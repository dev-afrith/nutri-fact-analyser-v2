package com.nutrifact.service;

import com.nutrifact.entity.FoodItem;
import com.nutrifact.entity.HealthProfile;
import com.nutrifact.repository.FoodItemRepository;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
public class AlternativeEngineService {

    private final FoodItemRepository foodItemRepo;
    private final NutritionCalculationService nutritionCalc;
    private final SuitabilityService suitabilityService;

    public AlternativeEngineService(
            FoodItemRepository foodItemRepo,
            NutritionCalculationService nutritionCalc,
            SuitabilityService suitabilityService) {
        this.foodItemRepo = foodItemRepo;
        this.nutritionCalc = nutritionCalc;
        this.suitabilityService = suitabilityService;
    }

    public List<Map<String, Object>> recommendAlternatives(
            String originalFoodName,
            Map<String, Double> origNutrients,
            HealthProfile profile,
            String allergyResponse) {

        List<FoodItem> candidates = foodItemRepo.findAll();
        List<String> dislikes = profile != null ? suitabilityService.parseList(profile.getDislikesJson()) : List.of();
        List<String> prefs = profile != null ? suitabilityService.parseList(profile.getDietaryPreferencesJson()) : List.of();

        double origCal = origNutrients.getOrDefault("caloriesKcal", 100.0) != null ? origNutrients.getOrDefault("caloriesKcal", 100.0) : 100.0;
        double origProt = origNutrients.getOrDefault("proteinG", 2.0) != null ? origNutrients.getOrDefault("proteinG", 2.0) : 2.0;
        double origFibre = origNutrients.getOrDefault("fibreG", 2.0) != null ? origNutrients.getOrDefault("fibreG", 2.0) : 2.0;

        List<Map<String, Object>> scored = new ArrayList<>();

        for (FoodItem cand : candidates) {
            if (cand.getName().equalsIgnoreCase(originalFoodName)) continue;
            if (cand.getCaloriesPer100g() == null || cand.getCaloriesPer100g() <= 0) continue;

            // Exclude dislikes
            boolean disliked = dislikes.stream().anyMatch(d -> cand.getName().toLowerCase().contains(d.toLowerCase()));
            if (disliked) continue;

            // Respect strict vegan/vegetarian preferences
            String dTags = cand.getDietaryTags() == null ? "" : cand.getDietaryTags().toLowerCase();
            if (prefs.stream().anyMatch(p -> p.equalsIgnoreCase("Vegan")) && !dTags.contains("vegan")) continue;
            if (prefs.stream().anyMatch(p -> p.equalsIgnoreCase("Vegetarian")) && !dTags.contains("vegetarian")) continue;

            // Calculate equivalent serving grams based on calories (bounded 30g - 350g)
            double rawEqGrams = (origCal / cand.getCaloriesPer100g()) * 100.0;
            double eqGrams = Math.max(30.0, Math.min(350.0, Math.round(rawEqGrams)));

            Map<String, Double> scaled = nutritionCalc.computeScaledNutrients(cand, eqGrams);
            var suit = suitabilityService.evaluate(cand.getName(), cand.getAllergenTags(), cand.getIngredientsText(), scaled, profile, "NO");

            if ("AVOID".equals(suit.status())) continue;

            double candProt = scaled.getOrDefault("proteinG", 0.0) != null ? scaled.get("proteinG") : 0.0;
            double candFibre = scaled.getOrDefault("fibreG", 0.0) != null ? scaled.get("fibreG") : 0.0;
            double candCal = scaled.getOrDefault("caloriesKcal", 0.0) != null ? scaled.get("caloriesKcal") : 0.0;

            double calSim = 1.0 - Math.min(1.0, Math.abs(origCal - candCal) / Math.max(origCal, 100.0));
            double protSim = 1.0 - Math.min(1.0, Math.abs(origProt - candProt) / Math.max(origProt, 5.0));
            double fibreBonus = candFibre >= origFibre ? 0.15 : 0.0;
            double localBonus = (cand.getRegionTag() != null && (cand.getRegionTag().contains("Tamil Nadu") || cand.getRegionTag().contains("India"))) ? 0.12 : 0.0;
            double suitBonus = "SUITABLE".equals(suit.status()) ? 0.1 : -0.1;

            double totalScore = Math.max(0.1, Math.min(0.99, (calSim * 0.45) + (protSim * 0.35) + fibreBonus + localBonus + suitBonus));

            String reason = String.format(
                    "Comparable energy (~%.0f kcal in %.0fg)%s%s.",
                    candCal, eqGrams,
                    candFibre >= origFibre ? " with strong dietary fibre" : "",
                    localBonus > 0 ? "; commonly available in Tamil Nadu & India" : ""
            );

            Map<String, Object> entry = new LinkedHashMap<>();
            entry.put("foodName", cand.getName());
            entry.put("category", cand.getCategory());
            entry.put("regionTag", cand.getRegionTag());
            entry.put("imageUrl", cand.getImageUrl());
            entry.put("dataSource", cand.getDataSource());
            entry.put("equivalentServingGrams", eqGrams);
            entry.put("similarityScore", Math.round(totalScore * 100.0) / 100.0);
            entry.put("suitabilityStatus", suit.status());
            entry.put("reason", reason);
            entry.put("nutrients", scaled);
            scored.add(entry);
        }

        scored.sort((a, b) -> Double.compare((Double) b.get("similarityScore"), (Double) a.get("similarityScore")));
        return scored.stream().limit(5).toList();
    }
}
