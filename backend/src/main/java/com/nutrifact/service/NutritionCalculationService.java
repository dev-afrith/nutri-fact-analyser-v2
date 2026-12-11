package com.nutrifact.service;

import com.nutrifact.entity.FoodItem;
import com.nutrifact.entity.HealthProfile;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class NutritionCalculationService {

    public Double scalePer100g(Double per100g, double grams) {
        if (per100g == null) return null;
        return Math.round((per100g * grams / 100.0) * 100.0) / 100.0;
    }

    public double resolveServingGrams(Double quantity, String unit) {
        if (quantity == null || quantity <= 0) return 100.0;
        String u = unit == null ? "g" : unit.toLowerCase();
        return switch (u) {
            case "piece", "pieces" -> quantity * 100.0;
            case "serving", "servings" -> quantity * 150.0;
            case "cup", "cups" -> quantity * 240.0;
            case "bowl", "bowls" -> quantity * 250.0;
            default -> quantity;
        };
    }

    public Map<String, Double> computeScaledNutrients(FoodItem food, double grams) {
        Map<String, Double> map = new LinkedHashMap<>();
        map.put("caloriesKcal", scalePer100g(food.getCaloriesPer100g(), grams));
        map.put("proteinG", scalePer100g(food.getProteinPer100g(), grams));
        map.put("carbsG", scalePer100g(food.getCarbsPer100g(), grams));
        map.put("fatG", scalePer100g(food.getFatPer100g(), grams));
        map.put("saturatedFatG", scalePer100g(food.getSaturatedFatPer100g(), grams));
        map.put("sugarG", scalePer100g(food.getSugarPer100g(), grams));
        map.put("fibreG", scalePer100g(food.getFibrePer100g(), grams));
        map.put("sodiumMg", scalePer100g(food.getSodiumMgPer100g(), grams));
        map.put("potassiumMg", scalePer100g(food.getPotassiumMgPer100g(), grams));
        map.put("calciumMg", scalePer100g(food.getCalciumMgPer100g(), grams));
        map.put("ironMg", scalePer100g(food.getIronMgPer100g(), grams));
        map.put("vitaminCMg", scalePer100g(food.getVitaminCMgPer100g(), grams));
        return map;
    }

    public Map<String, Integer> computeDailyPercentages(Map<String, Double> n, HealthProfile profile) {
        int calTarget = (profile != null && profile.getDailyCalorieTarget() != null) ? profile.getDailyCalorieTarget() : 2000;
        double protTarget = (profile != null && profile.getProteinTargetG() != null) ? profile.getProteinTargetG() : 50.0;
        double carbTarget = (profile != null && profile.getCarbsTargetG() != null) ? profile.getCarbsTargetG() : 250.0;
        double fatTarget = (profile != null && profile.getFatTargetG() != null) ? profile.getFatTargetG() : 65.0;

        Map<String, Integer> pct = new LinkedHashMap<>();
        pct.put("calories", n.get("caloriesKcal") == null ? null : (int) Math.round((n.get("caloriesKcal") / calTarget) * 100));
        pct.put("protein", n.get("proteinG") == null ? null : (int) Math.round((n.get("proteinG") / protTarget) * 100));
        pct.put("carbs", n.get("carbsG") == null ? null : (int) Math.round((n.get("carbsG") / carbTarget) * 100));
        pct.put("fat", n.get("fatG") == null ? null : (int) Math.round((n.get("fatG") / fatTarget) * 100));
        return pct;
    }

    public Map<String, Object> computeScoreBreakdown(Map<String, Double> n) {
        List<String> positive = new ArrayList<>();
        List<String> negative = new ArrayList<>();
        List<String> missing = new ArrayList<>();

        if (n.get("caloriesKcal") == null) missing.add("Calories");
        if (n.get("proteinG") == null) missing.add("Protein");
        if (n.get("carbsG") == null) missing.add("Carbohydrates");
        if (n.get("fatG") == null) missing.add("Total fat");
        if (n.get("sugarG") == null) missing.add("Sugar");
        if (n.get("fibreG") == null) missing.add("Fibre");
        if (n.get("sodiumMg") == null) missing.add("Sodium");
        if (n.get("saturatedFatG") == null) missing.add("Saturated fat");

        if (n.get("fibreG") != null && n.get("fibreG") >= 3.0) positive.add("Good dietary fibre (" + n.get("fibreG") + "g)");
        if (n.get("proteinG") != null && n.get("proteinG") >= 5.0) positive.add("Meaningful protein (" + n.get("proteinG") + "g)");
        if (n.get("sugarG") != null && n.get("sugarG") > 15.0) negative.add("Elevated sugar (" + n.get("sugarG") + "g)");
        if (n.get("sodiumMg") != null && n.get("sodiumMg") > 400.0) negative.add("Elevated sodium (" + n.get("sodiumMg") + "mg)");
        if (n.get("saturatedFatG") != null && n.get("saturatedFatG") > 5.0) negative.add("Elevated saturated fat (" + n.get("saturatedFatG") + "g)");

        return Map.of(
                "positive", positive,
                "negative", negative,
                "missing", missing,
                "method", "Starts from a 70-point baseline and adjusts for verified fibre, protein, sugar, sodium, and saturated fat. Missing values never increase the score."
        );
    }

    public Integer computeExplainableHealthScore(Map<String, Double> n) {
        if (n.get("caloriesKcal") == null || n.get("proteinG") == null
                || n.get("carbsG") == null || n.get("fatG") == null) {
            return null; // Insufficient macronutrient data
        }
        if (n.get("sugarG") == null && n.get("sodiumMg") == null && n.get("fibreG") == null) {
            return null; // Insufficient risk/benefit data to calculate a reliable score
        }
        int score = 70;
        if (n.get("fibreG") != null && n.get("fibreG") >= 3.0) score += 10;
        if (n.get("proteinG") != null && n.get("proteinG") >= 5.0) score += 10;
        if (n.get("sugarG") != null && n.get("sugarG") > 15.0) score -= 15;
        if (n.get("sodiumMg") != null && n.get("sodiumMg") > 400.0) score -= 15;
        if (n.get("saturatedFatG") != null && n.get("saturatedFatG") > 5.0) score -= 10;
        return Math.max(10, Math.min(98, score));
    }
}
