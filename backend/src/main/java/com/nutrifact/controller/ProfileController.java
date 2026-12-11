package com.nutrifact.controller;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.nutrifact.entity.HealthProfile;
import com.nutrifact.exception.ApiException;
import com.nutrifact.repository.HealthProfileRepository;
import com.nutrifact.service.HealthCalculationService;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/profiles")
public class ProfileController {

    private static final ObjectMapper MAPPER = new ObjectMapper();

    private final HealthProfileRepository profileRepo;
    private final HealthCalculationService calcService;

    public ProfileController(HealthProfileRepository profileRepo, HealthCalculationService calcService) {
        this.profileRepo = profileRepo;
        this.calcService = calcService;
    }

    @GetMapping
    public List<Map<String, Object>> list(Authentication auth) {
        Long userId = (Long) auth.getPrincipal();
        return profileRepo.findByUserIdOrderByIdAsc(userId).stream().map(ProfileController::toDto).toList();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, Object> create(Authentication auth, @RequestBody Map<String, Object> body) {
        Long userId = (Long) auth.getPrincipal();
        HealthProfile p = new HealthProfile();
        p.setUserId(userId);
        applyBody(p, body);
        calcService.computeAndApplyTargets(p);
        return toDto(profileRepo.save(p));
    }

    @PutMapping("/{id}")
    public Map<String, Object> update(Authentication auth, @PathVariable Long id, @RequestBody Map<String, Object> body) {
        Long userId = (Long) auth.getPrincipal();
        HealthProfile p = profileRepo.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Health profile not found."));
        applyBody(p, body);
        calcService.computeAndApplyTargets(p);
        return toDto(profileRepo.save(p));
    }

    @DeleteMapping("/{id}")
    public Map<String, String> delete(Authentication auth, @PathVariable Long id) {
        Long userId = (Long) auth.getPrincipal();
        List<HealthProfile> all = profileRepo.findByUserIdOrderByIdAsc(userId);
        if (all.size() <= 1) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Cannot delete the last remaining profile.");
        }
        HealthProfile p = profileRepo.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Health profile not found."));
        profileRepo.delete(p);
        return Map.of("message", "Profile deleted.");
    }

    @PostMapping("/{id}/allergies")
    public Map<String, Object> addAllergy(Authentication auth, @PathVariable Long id, @RequestBody Map<String, String> body) {
        Long userId = (Long) auth.getPrincipal();
        HealthProfile p = profileRepo.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Health profile not found."));
        String allergen = body.get("allergen");
        if (allergen == null || allergen.isBlank()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Allergen name is required.");
        }
        List<String> list = new ArrayList<>(parseList(p.getAllergiesJson()));
        if (list.stream().noneMatch(a -> a.equalsIgnoreCase(allergen.trim()))) {
            list.add(allergen.trim());
        }
        p.setAllergiesJson(writeList(list));
        return toDto(profileRepo.save(p));
    }

    @PutMapping("/{id}/hydration-target")
    public Map<String, Object> updateWaterTarget(Authentication auth, @PathVariable Long id, @RequestBody Map<String, Integer> body) {
        Long userId = (Long) auth.getPrincipal();
        HealthProfile p = profileRepo.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Health profile not found."));
        Integer target = body.get("targetMl");
        if (target == null || target < 300 || target > 8000) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Water target must be between 300 ml and 8000 ml.");
        }
        p.setDailyWaterTargetMl(target);
        return toDto(profileRepo.save(p));
    }

    private void applyBody(HealthProfile p, Map<String, Object> body) {
        if (body.get("fullName") != null) p.setFullName(String.valueOf(body.get("fullName")).trim());
        if (body.get("relation") != null) p.setRelation(String.valueOf(body.get("relation")));
        if (body.get("age") instanceof Number n) p.setAge(n.intValue());
        if (body.get("gender") != null) p.setGender(String.valueOf(body.get("gender")));
        if (body.get("heightCm") instanceof Number n) p.setHeightCm(n.doubleValue());
        if (body.get("weightKg") instanceof Number n) p.setWeightKg(n.doubleValue());
        if (body.get("activityLevel") != null) p.setActivityLevel(String.valueOf(body.get("activityLevel")));
        if (body.get("dailyWaterTargetMl") instanceof Number n) p.setDailyWaterTargetMl(n.intValue());
        if (body.get("healthGoal") != null) p.setHealthGoal(String.valueOf(body.get("healthGoal")));
        if (body.get("conditions") instanceof List<?> l) p.setConditionsJson(writeList(l));
        if (body.get("customConditions") instanceof List<?> l) p.setCustomConditionsJson(writeList(l));
        if (body.get("allergies") instanceof List<?> l) p.setAllergiesJson(writeList(l));
        if (body.get("dietaryPreferences") instanceof List<?> l) p.setDietaryPreferencesJson(writeList(l));
        if (body.get("dislikes") instanceof List<?> l) p.setDislikesJson(writeList(l));
        if (body.get("onboardingCompleted") instanceof Boolean b) p.setOnboardingCompleted(b);
    }

    public static Map<String, Object> toDto(HealthProfile p) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", p.getId());
        m.put("fullName", p.getFullName());
        m.put("relation", p.getRelation());
        m.put("age", p.getAge());
        m.put("gender", p.getGender());
        m.put("heightCm", p.getHeightCm());
        m.put("weightKg", p.getWeightKg());
        m.put("activityLevel", p.getActivityLevel());
        m.put("bmi", p.getBmi());
        m.put("bmr", p.getBmr());
        m.put("dailyCalorieTarget", p.getDailyCalorieTarget());
        m.put("proteinTargetG", p.getProteinTargetG());
        m.put("carbsTargetG", p.getCarbsTargetG());
        m.put("fatTargetG", p.getFatTargetG());
        m.put("fibreTargetG", p.getFibreTargetG());
        m.put("dailyWaterTargetMl", p.getDailyWaterTargetMl());
        m.put("healthGoal", p.getHealthGoal());
        m.put("conditions", parseList(p.getConditionsJson()));
        m.put("customConditions", parseList(p.getCustomConditionsJson()));
        m.put("allergies", parseList(p.getAllergiesJson()));
        m.put("dietaryPreferences", parseList(p.getDietaryPreferencesJson()));
        m.put("dislikes", parseList(p.getDislikesJson()));
        m.put("onboardingCompleted", p.isOnboardingCompleted());
        return m;
    }

    private static List<String> parseList(String json) {
        if (json == null || json.isBlank()) return List.of();
        try {
            return MAPPER.readValue(json, new TypeReference<>() {});
        } catch (Exception e) {
            return List.of();
        }
    }

    private static String writeList(List<?> list) {
        try {
            return MAPPER.writeValueAsString(list);
        } catch (Exception e) {
            return "[]";
        }
    }
}
