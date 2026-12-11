package com.nutrifact.controller;

import com.nutrifact.entity.FoodItem;
import com.nutrifact.entity.HealthProfile;
import com.nutrifact.exception.ApiException;
import com.nutrifact.repository.FoodItemRepository;
import com.nutrifact.repository.HealthProfileRepository;
import com.nutrifact.service.AlternativeEngineService;
import com.nutrifact.service.ExternalFoodIntegrationService;
import com.nutrifact.service.NutritionCalculationService;
import com.nutrifact.service.SuitabilityService;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api")
public class AnalysisController {

    private final FoodItemRepository foodRepo;
    private final HealthProfileRepository profileRepo;
    private final NutritionCalculationService nutritionCalc;
    private final SuitabilityService suitabilityService;
    private final AlternativeEngineService altEngine;
    private final ExternalFoodIntegrationService externalService;

    public AnalysisController(
            FoodItemRepository foodRepo,
            HealthProfileRepository profileRepo,
            NutritionCalculationService nutritionCalc,
            SuitabilityService suitabilityService,
            AlternativeEngineService altEngine,
            ExternalFoodIntegrationService externalService) {
        this.foodRepo = foodRepo;
        this.profileRepo = profileRepo;
        this.nutritionCalc = nutritionCalc;
        this.suitabilityService = suitabilityService;
        this.altEngine = altEngine;
        this.externalService = externalService;
    }

    @PostMapping("/analysis")
    public Map<String, Object> analyze(Authentication auth, @RequestBody Map<String, Object> body) {
        HealthProfile profile = resolveOwnedProfile(auth, body.get("profileId"));
        String foodName = String.valueOf(body.getOrDefault("foodName", "")).trim();
        if (foodName.isBlank()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Food name is required.");
        }

        double servingGrams = body.get("servingGrams") instanceof Number n
                ? n.doubleValue()
                : nutritionCalc.resolveServingGrams(
                        body.get("servingQuantity") instanceof Number q ? q.doubleValue() : 100.0,
                        body.get("servingUnit") != null ? String.valueOf(body.get("servingUnit")) : "g");

        FoodItem food = resolveFoodItem(body, foodName);
        Map<String, Double> nutrients;
        if (body.get("overrideNutrients") instanceof Map<?, ?> ov) {
            nutrients = mapOverrideNutrients(ov);
        } else if (food != null) {
            nutrients = nutritionCalc.computeScaledNutrients(food, servingGrams);
        } else {
            nutrients = emptyNutrients();
        }

        String dataSource = body.get("dataSource") != null
                ? String.valueOf(body.get("dataSource"))
                : (food != null ? food.getDataSource() : "Data Unavailable");

        String allergyResponse = body.get("allergyResponse") != null ? String.valueOf(body.get("allergyResponse")) : null;
        var suit = suitabilityService.evaluate(
                foodName,
                food != null ? food.getAllergenTags() : null,
                food != null ? food.getIngredientsText() : null,
                nutrients,
                profile,
                allergyResponse
        );

        String submittedImageUrl = body.get("imageUrl") != null ? String.valueOf(body.get("imageUrl")).trim() : null;
        String resolvedImageUrl = (submittedImageUrl != null && !submittedImageUrl.isBlank())
                ? submittedImageUrl
                : (food != null ? food.getImageUrl() : null);

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("foodName", food != null ? food.getName() : foodName);
        res.put("category", food != null ? food.getCategory() : "Food");
        res.put("brand", food != null ? food.getBrand() : body.get("brand"));
        res.put("barcode", food != null ? food.getBarcode() : body.get("barcode"));
        res.put("isPackaged", Boolean.TRUE.equals(body.get("isPackaged")) || (food != null && food.isPackaged()));
        res.put("imageUrl", resolvedImageUrl);
        res.put("servingGrams", servingGrams);
        res.put("dataSource", dataSource);
        res.put("nutrients", nutrients);
        res.put("per100gNutrients", food != null ? nutritionCalc.computeScaledNutrients(food, 100.0) : emptyNutrients());
        res.put("dailyPercentages", nutritionCalc.computeDailyPercentages(nutrients, profile));
        res.put("healthScore", nutritionCalc.computeExplainableHealthScore(nutrients));
        res.put("healthScoreBreakdown", nutritionCalc.computeScoreBreakdown(nutrients));
        res.put("suitabilityStatus", suit.status());
        res.put("suitabilityReason", suit.reason());
        res.put("benefits", suit.benefits());
        res.put("concerns", suit.concerns());
        res.put("allergyResponse", allergyResponse);
        res.put("ingredientsText", food != null ? food.getIngredientsText() : null);
        res.put("declaredAllergens", (food != null && food.getAllergenTags() != null && !food.getAllergenTags().isBlank())
                ? Arrays.stream(food.getAllergenTags().split(",")).map(String::trim).filter(s -> !s.isEmpty()).toList()
                : List.of());
        return res;
    }

    @PostMapping("/analysis/recalculate")
    public Map<String, Object> recalculate(Authentication auth, @RequestBody Map<String, Object> body) {
        return analyze(auth, body);
    }

    @PostMapping("/alternatives")
    @SuppressWarnings("unchecked")
    public Map<String, Object> alternatives(Authentication auth, @RequestBody Map<String, Object> body) {
        HealthProfile profile = resolveOwnedProfile(auth, body.get("profileId"));
        String foodName = String.valueOf(body.getOrDefault("foodName", ""));
        String allergyResponse = body.get("allergyResponse") != null ? String.valueOf(body.get("allergyResponse")) : null;
        Map<String, Double> origNutrients = new LinkedHashMap<>();
        if (body.get("nutrients") instanceof Map<?, ?> raw) {
            raw.forEach((k, v) -> {
                if (v instanceof Number num) origNutrients.put(String.valueOf(k), num.doubleValue());
            });
        }
        List<Map<String, Object>> alts = altEngine.recommendAlternatives(foodName, origNutrients, profile, allergyResponse);
        return Map.of("alternatives", alts);
    }

    private HealthProfile resolveOwnedProfile(Authentication auth, Object rawProfileId) {
        if (auth == null || rawProfileId == null) return null;
        Long userId = (Long) auth.getPrincipal();
        Long profileId = ((Number) rawProfileId).longValue();
        return profileRepo.findByIdAndUserId(profileId, userId)
                .orElseThrow(() -> new ApiException(HttpStatus.FORBIDDEN, "Profile does not belong to current user."));
    }

    private FoodItem resolveFoodItem(Map<String, Object> body, String foodName) {
        if (body.get("foodId") instanceof Number idNum) {
            Optional<FoodItem> byId = foodRepo.findById(idNum.longValue());
            if (byId.isPresent()) return byId.get();
        }
        if (body.get("barcode") != null) {
            String bc = String.valueOf(body.get("barcode"));
            Optional<FoodItem> byBc = foodRepo.findFirstByBarcode(bc)
                    .or(() -> externalService.lookupOpenFoodFactsBarcode(bc));
            if (byBc.isPresent()) return byBc.get();
        }
        Optional<FoodItem> local = foodRepo.findFirstByNameIgnoreCase(foodName);
        if (local.isPresent()) return local.get();
        List<FoodItem> usda = externalService.searchUsdaFoods(foodName);
        return usda.isEmpty() ? null : usda.get(0);
    }

    private Map<String, Double> mapOverrideNutrients(Map<?, ?> ov) {
        Map<String, Double> m = emptyNutrients();
        for (String key : m.keySet()) {
            Object val = ov.get(key);
            if (val instanceof Number n) m.put(key, n.doubleValue());
        }
        return m;
    }

    private Map<String, Double> emptyNutrients() {
        Map<String, Double> m = new LinkedHashMap<>();
        for (String k : List.of("caloriesKcal", "proteinG", "carbsG", "fatG", "saturatedFatG",
                "sugarG", "fibreG", "sodiumMg", "potassiumMg", "calciumMg", "ironMg", "vitaminCMg")) {
            m.put(k, null);
        }
        return m;
    }
}
