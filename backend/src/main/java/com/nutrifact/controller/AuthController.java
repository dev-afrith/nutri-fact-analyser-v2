package com.nutrifact.controller;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.nutrifact.entity.AccountSettings;
import com.nutrifact.entity.HealthProfile;
import com.nutrifact.entity.User;
import com.nutrifact.exception.ApiException;
import com.nutrifact.repository.AccountSettingsRepository;
import com.nutrifact.repository.HealthProfileRepository;
import com.nutrifact.repository.UserRepository;
import com.nutrifact.security.JwtService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api")
public class AuthController {

    private final UserRepository userRepo;
    private final HealthProfileRepository profileRepo;
    private final AccountSettingsRepository settingsRepo;
    private final PasswordEncoder encoder;
    private final JwtService jwtService;
    private final ObjectMapper mapper = new ObjectMapper();
    private final HttpClient http = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(10)).build();

    @Value("${app.google.client-id:}")
    private String googleClientId;

    public AuthController(
            UserRepository userRepo,
            HealthProfileRepository profileRepo,
            AccountSettingsRepository settingsRepo,
            PasswordEncoder encoder,
            JwtService jwtService) {
        this.userRepo = userRepo;
        this.profileRepo = profileRepo;
        this.settingsRepo = settingsRepo;
        this.encoder = encoder;
        this.jwtService = jwtService;
    }

    public record RegisterRequest(
            @NotBlank @Size(max = 120) String fullName,
            @NotBlank @Email String email,
            @NotBlank @Size(min = 8, max = 100) String password) {}

    public record LoginRequest(
            @NotBlank @Email String email,
            @NotBlank String password) {}

    @PostMapping("/auth/register")
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, Object> register(@Valid @RequestBody RegisterRequest req) {
        if (userRepo.existsByEmailIgnoreCase(req.email())) {
            throw new ApiException(HttpStatus.CONFLICT, "An account with this email already exists.");
        }
        User user = new User();
        user.setFullName(req.fullName().trim());
        user.setEmail(req.email().trim().toLowerCase());
        user.setPasswordHash(encoder.encode(req.password()));
        user = userRepo.save(user);

        AccountSettings settings = new AccountSettings();
        settings.setUserId(user.getId());
        settingsRepo.save(settings);

        HealthProfile defaultProfile = new HealthProfile();
        defaultProfile.setUserId(user.getId());
        defaultProfile.setFullName(user.getFullName());
        defaultProfile.setRelation("Self");
        defaultProfile.setOnboardingCompleted(false);
        defaultProfile = profileRepo.save(defaultProfile);

        String token = jwtService.generateToken(user.getId(), user.getEmail());
        return Map.of(
                "token", token,
                "user", Map.of("id", user.getId(), "fullName", user.getFullName(), "email", user.getEmail()),
                "profiles", List.of(ProfileController.toDto(defaultProfile))
        );
    }

    @PostMapping("/auth/login")
    public Map<String, Object> login(@Valid @RequestBody LoginRequest req) {
        User user = userRepo.findByEmailIgnoreCase(req.email().trim())
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Invalid email or password."));
        if (!encoder.matches(req.password(), user.getPasswordHash())) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Invalid email or password.");
        }
        List<Map<String, Object>> profiles = profileRepo.findByUserIdOrderByIdAsc(user.getId())
                .stream().map(ProfileController::toDto).toList();
        String token = jwtService.generateToken(user.getId(), user.getEmail());
        return Map.of(
                "token", token,
                "user", Map.of("id", user.getId(), "fullName", user.getFullName(), "email", user.getEmail()),
                "profiles", profiles
        );
    }

    @GetMapping("/auth/google/config")
    public Map<String, Object> googleConfig() {
        boolean configured = googleClientId != null && !googleClientId.isBlank();
        return Map.of("configured", configured, "clientId", configured ? googleClientId : "");
    }

    @PostMapping("/auth/google")
    public Map<String, Object> googleSignIn(@RequestBody Map<String, String> body) {
        if (googleClientId == null || googleClientId.isBlank()) {
            throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE, "Google Sign-In is not configured.");
        }
        String credential = body.get("credential");
        if (credential == null || credential.isBlank()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Google ID token is required.");
        }
        try {
            HttpRequest req = HttpRequest.newBuilder(
                    URI.create("https://oauth2.googleapis.com/tokeninfo?id_token=" + credential))
                    .timeout(Duration.ofSeconds(10))
                    .GET().build();
            HttpResponse<String> res = http.send(req, HttpResponse.BodyHandlers.ofString());
            if (res.statusCode() != 200) {
                throw new ApiException(HttpStatus.UNAUTHORIZED, "Invalid Google token.");
            }
            JsonNode info = mapper.readTree(res.body());
            if (!googleClientId.equals(info.path("aud").asText())) {
                throw new ApiException(HttpStatus.UNAUTHORIZED, "Google token audience mismatch.");
            }
            String email = info.path("email").asText("").trim().toLowerCase();
            String name = info.path("name").asText("NutriFact User").trim();
            if (email.isBlank() || !info.path("email_verified").asBoolean(false)) {
                throw new ApiException(HttpStatus.UNAUTHORIZED, "Verified Google email is required.");
            }

            User user = userRepo.findByEmailIgnoreCase(email).orElseGet(() -> {
                User u = new User();
                u.setFullName(name);
                u.setEmail(email);
                u.setPasswordHash(encoder.encode(UUID.randomUUID().toString()));
                u = userRepo.save(u);

                AccountSettings s = new AccountSettings();
                s.setUserId(u.getId());
                settingsRepo.save(s);

                HealthProfile p = new HealthProfile();
                p.setUserId(u.getId());
                p.setFullName(u.getFullName());
                p.setRelation("Self");
                p.setOnboardingCompleted(false);
                profileRepo.save(p);
                return u;
            });

            List<Map<String, Object>> profiles = profileRepo.findByUserIdOrderByIdAsc(user.getId())
                    .stream().map(ProfileController::toDto).toList();
            String token = jwtService.generateToken(user.getId(), user.getEmail());
            return Map.of(
                    "token", token,
                    "user", Map.of("id", user.getId(), "fullName", user.getFullName(), "email", user.getEmail()),
                    "profiles", profiles
            );
        } catch (ApiException e) {
            throw e;
        } catch (Exception e) {
            throw new ApiException(HttpStatus.BAD_GATEWAY, "Unable to verify Google Sign-In.");
        }
    }

    @GetMapping("/auth/me")
    public Map<String, Object> me(Authentication auth) {
        Long userId = (Long) auth.getPrincipal();
        User user = userRepo.findById(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Account not found."));
        return Map.of("id", user.getId(), "fullName", user.getFullName(), "email", user.getEmail());
    }

    @PostMapping("/auth/logout")
    public Map<String, String> logout() {
        return Map.of("message", "Signed out successfully.");
    }

    @PostMapping("/auth/forgot-password")
    public Map<String, String> forgotPassword(@RequestBody Map<String, String> body) {
        return Map.of("message", "Password reset email delivery is not configured in local mode. Configure MAIL_HOST and MAIL_USERNAME in .env to enable email delivery.");
    }

    @PutMapping("/account")
    public Map<String, Object> updateAccount(Authentication auth, @RequestBody Map<String, String> body) {
        Long userId = (Long) auth.getPrincipal();
        User user = userRepo.findById(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found."));
        if (body.containsKey("fullName") && !body.get("fullName").isBlank()) {
            user.setFullName(body.get("fullName").trim());
            user = userRepo.save(user);
        }
        return Map.of("id", user.getId(), "fullName", user.getFullName(), "email", user.getEmail());
    }
}
