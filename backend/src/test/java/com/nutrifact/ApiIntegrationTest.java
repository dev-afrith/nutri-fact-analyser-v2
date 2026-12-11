package com.nutrifact;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.nutrifact.entity.FoodItem;
import com.nutrifact.repository.FoodItemRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class ApiIntegrationTest {

    @Autowired private MockMvc mvc;
    @Autowired private FoodItemRepository foodRepo;
    private final ObjectMapper mapper = new ObjectMapper();

    @BeforeEach
    void seedFoods() {
        if (foodRepo.count() == 0) {
            FoodItem banana = new FoodItem();
            banana.setName("Banana");
            banana.setCategory("Fruits");
            banana.setRegionTag("Tamil Nadu,Global");
            banana.setCaloriesPer100g(89.0);
            banana.setProteinPer100g(1.09);
            banana.setCarbsPer100g(22.84);
            banana.setFatPer100g(0.33);
            banana.setSugarPer100g(12.23);
            banana.setFibrePer100g(2.6);
            banana.setAllergenTags("banana");
            banana.setDietaryTags("vegan,vegetarian");
            foodRepo.save(banana);

            FoodItem guava = new FoodItem();
            guava.setName("Guava");
            guava.setCategory("Fruits");
            guava.setRegionTag("Tamil Nadu,India");
            guava.setCaloriesPer100g(68.0);
            guava.setProteinPer100g(2.55);
            guava.setCarbsPer100g(14.32);
            guava.setFatPer100g(0.95);
            guava.setSugarPer100g(8.92);
            guava.setFibrePer100g(5.4);
            guava.setDietaryTags("vegan,vegetarian");
            foodRepo.save(guava);
        }
    }

    @Test
    void fullEndToEndWorkflowWithProfileIsolation() throws Exception {
        // 1. Register User A
        MvcResult regA = mvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"fullName\":\"Afrith\",\"email\":\"afrith@test.local\",\"password\":\"Password123\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.token").exists())
                .andReturn();
        JsonNode regJson = mapper.readTree(regA.getResponse().getContentAsString());
        String tokenA = regJson.get("token").asText();
        long profileIdA = regJson.get("profiles").get(0).get("id").asLong();

        // 2. Complete onboarding
        mvc.perform(put("/api/profiles/" + profileIdA)
                .header("Authorization", "Bearer " + tokenA)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"fullName\":\"Afrith\",\"age\":26,\"gender\":\"MALE\",\"heightCm\":175,\"weightKg\":70,\"onboardingCompleted\":true}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.bmi").value(22.9));

        // 3. Log hydration & verify persistence
        mvc.perform(post("/api/hydration")
                .header("Authorization", "Bearer " + tokenA)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"profileId\":" + profileIdA + ",\"amountMl\":500,\"localDate\":\"2026-12-11\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.consumedMl").value(500));

        // 4. Analyze Banana with YES allergy -> AVOID, then get Alternatives -> Guava
        mvc.perform(post("/api/analysis")
                .header("Authorization", "Bearer " + tokenA)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"profileId\":" + profileIdA + ",\"foodName\":\"Banana\",\"servingGrams\":100,\"allergyResponse\":\"YES\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.suitabilityStatus").value("AVOID"));

        mvc.perform(post("/api/alternatives")
                .header("Authorization", "Bearer " + tokenA)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"profileId\":" + profileIdA + ",\"foodName\":\"Banana\",\"nutrients\":{\"caloriesKcal\":89,\"proteinG\":1.09,\"fibreG\":2.6}}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.alternatives[0].foodName").value("Guava"));

        // 5. Register User B and verify User B cannot access User A's profile history
        MvcResult regB = mvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"fullName\":\"Other\",\"email\":\"other@test.local\",\"password\":\"Password123\"}"))
                .andExpect(status().isCreated())
                .andReturn();
        String tokenB = mapper.readTree(regB.getResponse().getContentAsString()).get("token").asText();

        mvc.perform(get("/api/history?profileId=" + profileIdA)
                .header("Authorization", "Bearer " + tokenB))
                .andExpect(status().isForbidden());
    }
}
