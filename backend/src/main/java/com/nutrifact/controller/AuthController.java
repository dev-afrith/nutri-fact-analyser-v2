package com.nutrifact.controller;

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
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class AuthController {

    private final UserRepository userRepo;
    private final HealthProfileRepository profileRepo;
    private final AccountSettingsRepository settingsRepo;
    private final PasswordEncoder encoder;
    private final JwtService jwtService;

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
