package com.nutrifact;

import com.nutrifact.entity.FoodItem;
import com.nutrifact.entity.HealthProfile;
import com.nutrifact.service.HealthCalculationService;
import com.nutrifact.service.NutritionCalculationService;
import com.nutrifact.service.SuitabilityService;
import org.junit.jupiter.api.Test;

import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;

class NutritionAndSuitabilityTest {

    private final HealthCalculationService healthCalc = new HealthCalculationService();
    private final NutritionCalculationService nutritionCalc = new NutritionCalculationService();
    private final SuitabilityService suitability = new SuitabilityService();

    @Test
    void bmiAndAdultBmrAreDeterministic() {
        HealthProfile p = new HealthProfile();
        p.setAge(28);
        p.setGender("MALE");
        p.setHeightCm(175.0);
        p.setWeightKg(70.0);
        p.setActivityLevel("MODERATE");

        healthCalc.computeAndApplyTargets(p);

        assertEquals(22.9, p.getBmi());
        assertEquals(1659.0, p.getBmr());
        assertNotNull(p.getDailyCalorieTarget());
        assertTrue(p.getDailyCalorieTarget() > 2400);
    }

    @Test
    void childAgeSkipsAdultMifflinStJeor() {
        HealthProfile child = new HealthProfile();
        child.setAge(10);
        child.setHeightCm(140.0);
        child.setWeightKg(35.0);

        healthCalc.computeAndApplyTargets(child);

        assertNotNull(child.getBmi());
        assertNull(child.getBmr());
        assertNull(child.getDailyCalorieTarget());
    }

    @Test
    void scalingPreservesNullMissingNutrients() {
        FoodItem f = new FoodItem();
        f.setCaloriesPer100g(89.0);
        f.setProteinPer100g(1.1);
        f.setVitaminCMgPer100g(null);

        Map<String, Double> scaled = nutritionCalc.computeScaledNutrients(f, 150.0);
        assertEquals(133.5, scaled.get("caloriesKcal"));
        assertEquals(1.65, scaled.get("proteinG"));
        assertNull(scaled.get("vitaminCMg"));
    }

    @Test
    void allergyYesTakesPriorityAndNotSureReturnsInsufficient() {
        Map<String, Double> n = Map.of("caloriesKcal", 89.0, "sugarG", 12.2, "fibreG", 2.6);

        var avoid = suitability.evaluate("Banana", "banana", null, n, null, "YES");
        assertEquals("AVOID", avoid.status());

        var unsure = suitability.evaluate("Banana", "banana", null, n, null, "NOT_SURE");
        assertEquals("INSUFFICIENT", unsure.status());
    }

    @Test
    void diabetesHighSugarTriggersModeration() {
        HealthProfile p = new HealthProfile();
        p.setConditionsJson("[\"Diabetes\"]");
        Map<String, Double> n = Map.of("caloriesKcal", 120.0, "sugarG", 18.0);

        var res = suitability.evaluate("Sweet Mango", "", null, n, p, "NO");
        assertEquals("MODERATION", res.status());
    }

    @Test
    void incompleteNutrientsReturnNullHealthScore() {
        Map<String, Double> incomplete = new java.util.HashMap<>();
        incomplete.put("caloriesKcal", 45.0);
        incomplete.put("proteinG", null);
        incomplete.put("carbsG", 11.0);
        incomplete.put("fatG", null);
        assertNull(nutritionCalc.computeExplainableHealthScore(incomplete));

        Map<String, Double> complete = Map.of(
                "caloriesKcal", 89.0, "proteinG", 1.1, "carbsG", 22.8,
                "fatG", 0.3, "sugarG", 12.2, "fibreG", 2.6);
        assertNotNull(nutritionCalc.computeExplainableHealthScore(complete));
    }
}
