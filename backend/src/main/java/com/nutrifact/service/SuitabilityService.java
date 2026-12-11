package com.nutrifact.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.nutrifact.entity.HealthProfile;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
public class SuitabilityService {

    private final ObjectMapper mapper = new ObjectMapper();

    public record SuitabilityResult(String status, String reason, List<String> benefits, List<String> concerns) {}

    public SuitabilityResult evaluate(
            String foodName,
            String allergenTags,
            String ingredientsText,
            Map<String, Double> nutrients,
            HealthProfile profile,
            String allergyResponse) {

        List<String> benefits = new ArrayList<>();
        List<String> concerns = new ArrayList<>();

        if (nutrients.get("fibreG") != null && nutrients.get("fibreG") >= 2.5) {
            benefits.add("Good source of dietary fibre (" + nutrients.get("fibreG") + "g).");
        }
        if (nutrients.get("proteinG") != null && nutrients.get("proteinG") >= 4.0) {
            benefits.add("Contributes meaningful protein (" + nutrients.get("proteinG") + "g).");
        }
        if (nutrients.get("potassiumMg") != null && nutrients.get("potassiumMg") >= 200.0) {
            benefits.add("Provides potassium (" + nutrients.get("potassiumMg") + "mg).");
        }
        if (nutrients.get("vitaminCMg") != null && nutrients.get("vitaminCMg") >= 10.0) {
            benefits.add("Contains Vitamin C (" + nutrients.get("vitaminCMg") + "mg).");
        }
        if (benefits.isEmpty()) {
            benefits.add("Provides macronutrient energy for daily activity.");
        }

        // 1. User reported active allergy
        if ("YES".equalsIgnoreCase(allergyResponse)) {
            concerns.add("You reported an allergy to " + foodName + ".");
            return new SuitabilityResult("AVOID",
                    "Avoid due to reported allergy to " + foodName + ". Explore personalized alternatives below.",
                    benefits, concerns);
        }

        // 2. Unsure allergy
        if ("NOT_SURE".equalsIgnoreCase(allergyResponse)) {
            concerns.add("Allergy status is uncertain; verify ingredients or consult a clinician before consuming.");
            return new SuitabilityResult("INSUFFICIENT",
                    "Insufficient information: allergy status is uncertain. Check ingredients carefully.",
                    benefits, concerns);
        }

        String combinedText = (foodName + " " + (allergenTags == null ? "" : allergenTags) + " " + (ingredientsText == null ? "" : ingredientsText)).toLowerCase();

        if (profile != null) {
            // 3. Saved profile allergies
            List<String> allergies = parseList(profile.getAllergiesJson());
            for (String a : allergies) {
                String clean = a.toLowerCase().trim();
                if (!clean.isEmpty() && combinedText.contains(clean)) {
                    concerns.add("Matches saved allergy: " + a + ".");
                    return new SuitabilityResult("AVOID",
                            "Avoid: matches your saved allergy (" + a + ").",
                            benefits, concerns);
                }
            }

            // 4. Health conditions
            List<String> conditions = parseList(profile.getConditionsJson());
            boolean moderate = false;

            for (String c : conditions) {
                String lc = c.toLowerCase();
                if (lc.contains("diabetes") && nutrients.get("sugarG") != null && nutrients.get("sugarG") > 10.0) {
                    moderate = true;
                    concerns.add("Contains " + nutrients.get("sugarG") + "g sugar; monitor portion size for blood sugar management.");
                }
                if (lc.contains("blood pressure") && nutrients.get("sodiumMg") != null && nutrients.get("sodiumMg") > 250.0) {
                    moderate = true;
                    concerns.add("Contains " + nutrients.get("sodiumMg") + "mg sodium; moderate intake recommended for blood pressure.");
                }
                if (lc.contains("cholesterol") && nutrients.get("saturatedFatG") != null && nutrients.get("saturatedFatG") > 3.5) {
                    moderate = true;
                    concerns.add("Contains " + nutrients.get("saturatedFatG") + "g saturated fat; consume in moderation.");
                }
                if (lc.contains("lactose") && (combinedText.contains("milk") || combinedText.contains("dairy") || combinedText.contains("lactose") || combinedText.contains("curd"))) {
                    return new SuitabilityResult("AVOID",
                            "Avoid or use lactose-free alternatives due to lactose intolerance.",
                            benefits, List.of("Contains dairy/lactose."));
                }
                if (lc.contains("gluten") && (combinedText.contains("wheat") || combinedText.contains("gluten"))) {
                    return new SuitabilityResult("AVOID",
                            "Avoid due to gluten-related dietary restriction.",
                            benefits, List.of("Contains wheat/gluten."));
                }
                if (lc.contains("kidney") && ((nutrients.get("potassiumMg") != null && nutrients.get("potassiumMg") > 300.0) || (nutrients.get("sodiumMg") != null && nutrients.get("sodiumMg") > 250.0))) {
                    moderate = true;
                    concerns.add("Notable potassium/sodium content; follow clinician-prescribed kidney dietary limits.");
                }
            }

            List<String> custom = parseList(profile.getCustomConditionsJson());
            if (!custom.isEmpty()) {
                concerns.add("Custom condition(s) recorded (" + String.join(", ", custom) + ") — verify against clinician guidance.");
                if (!moderate) {
                    return new SuitabilityResult("INSUFFICIENT",
                            "Insufficient clinical data for custom condition(s). Review nutrients against your clinician's advice.",
                            benefits, concerns);
                }
            }

            if (moderate) {
                return new SuitabilityResult("MODERATION",
                        "Consume in moderation based on your active health conditions and nutrient levels.",
                        benefits, concerns);
            }
        }

        if (nutrients.get("caloriesKcal") == null) {
            return new SuitabilityResult("INSUFFICIENT",
                    "Insufficient nutritional data available to evaluate suitability.",
                    benefits, concerns);
        }

        return new SuitabilityResult("SUITABLE",
                "Generally suitable based on available nutritional data and your active profile (educational guidance only).",
                benefits, concerns);
    }

    public List<String> parseList(String json) {
        if (json == null || json.isBlank()) return List.of();
        try {
            return mapper.readValue(json, new TypeReference<>() {});
        } catch (Exception e) {
            return List.of();
        }
    }
}
