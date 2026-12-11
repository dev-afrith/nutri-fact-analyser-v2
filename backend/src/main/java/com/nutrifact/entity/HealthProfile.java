package com.nutrifact.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "health_profiles")
public class HealthProfile {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(name = "full_name", nullable = false, length = 120)
    private String fullName;

    @Column(nullable = false, length = 60)
    private String relation = "Self";

    private Integer age;
    private String gender = "PREFER_NOT_TO_SAY";

    @Column(name = "height_cm")
    private Double heightCm;

    @Column(name = "weight_kg")
    private Double weightKg;

    @Column(name = "activity_level")
    private String activityLevel = "MODERATE";

    private Double bmi;
    private Double bmr;

    @Column(name = "daily_calorie_target")
    private Integer dailyCalorieTarget;

    @Column(name = "protein_target_g")
    private Double proteinTargetG;

    @Column(name = "carbs_target_g")
    private Double carbsTargetG;

    @Column(name = "fat_target_g")
    private Double fatTargetG;

    @Column(name = "fibre_target_g")
    private Double fibreTargetG;

    @Column(name = "daily_water_target_ml", nullable = false)
    private Integer dailyWaterTargetMl = 2500;

    @Column(name = "health_goal")
    private String healthGoal = "General wellness";

    @Column(name = "conditions_json", columnDefinition = "TEXT")
    private String conditionsJson;

    @Column(name = "custom_conditions_json", columnDefinition = "TEXT")
    private String customConditionsJson;

    @Column(name = "allergies_json", columnDefinition = "TEXT")
    private String allergiesJson;

    @Column(name = "dietary_preferences_json", columnDefinition = "TEXT")
    private String dietaryPreferencesJson;

    @Column(name = "dislikes_json", columnDefinition = "TEXT")
    private String dislikesJson;

    @Column(name = "onboarding_completed", nullable = false)
    private boolean onboardingCompleted = false;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt = Instant.now();

    @PreUpdate
    public void preUpdate() { this.updatedAt = Instant.now(); }

    public Long getId() { return id; }
    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }
    public String getRelation() { return relation; }
    public void setRelation(String relation) { this.relation = relation; }
    public Integer getAge() { return age; }
    public void setAge(Integer age) { this.age = age; }
    public String getGender() { return gender; }
    public void setGender(String gender) { this.gender = gender; }
    public Double getHeightCm() { return heightCm; }
    public void setHeightCm(Double heightCm) { this.heightCm = heightCm; }
    public Double getWeightKg() { return weightKg; }
    public void setWeightKg(Double weightKg) { this.weightKg = weightKg; }
    public String getActivityLevel() { return activityLevel; }
    public void setActivityLevel(String activityLevel) { this.activityLevel = activityLevel; }
    public Double getBmi() { return bmi; }
    public void setBmi(Double bmi) { this.bmi = bmi; }
    public Double getBmr() { return bmr; }
    public void setBmr(Double bmr) { this.bmr = bmr; }
    public Integer getDailyCalorieTarget() { return dailyCalorieTarget; }
    public void setDailyCalorieTarget(Integer dailyCalorieTarget) { this.dailyCalorieTarget = dailyCalorieTarget; }
    public Double getProteinTargetG() { return proteinTargetG; }
    public void setProteinTargetG(Double proteinTargetG) { this.proteinTargetG = proteinTargetG; }
    public Double getCarbsTargetG() { return carbsTargetG; }
    public void setCarbsTargetG(Double carbsTargetG) { this.carbsTargetG = carbsTargetG; }
    public Double getFatTargetG() { return fatTargetG; }
    public void setFatTargetG(Double fatTargetG) { this.fatTargetG = fatTargetG; }
    public Double getFibreTargetG() { return fibreTargetG; }
    public void setFibreTargetG(Double fibreTargetG) { this.fibreTargetG = fibreTargetG; }
    public Integer getDailyWaterTargetMl() { return dailyWaterTargetMl; }
    public void setDailyWaterTargetMl(Integer dailyWaterTargetMl) { this.dailyWaterTargetMl = dailyWaterTargetMl; }
    public String getHealthGoal() { return healthGoal; }
    public void setHealthGoal(String healthGoal) { this.healthGoal = healthGoal; }
    public String getConditionsJson() { return conditionsJson; }
    public void setConditionsJson(String conditionsJson) { this.conditionsJson = conditionsJson; }
    public String getCustomConditionsJson() { return customConditionsJson; }
    public void setCustomConditionsJson(String customConditionsJson) { this.customConditionsJson = customConditionsJson; }
    public String getAllergiesJson() { return allergiesJson; }
    public void setAllergiesJson(String allergiesJson) { this.allergiesJson = allergiesJson; }
    public String getDietaryPreferencesJson() { return dietaryPreferencesJson; }
    public void setDietaryPreferencesJson(String dietaryPreferencesJson) { this.dietaryPreferencesJson = dietaryPreferencesJson; }
    public String getDislikesJson() { return dislikesJson; }
    public void setDislikesJson(String dislikesJson) { this.dislikesJson = dislikesJson; }
    public boolean isOnboardingCompleted() { return onboardingCompleted; }
    public void setOnboardingCompleted(boolean onboardingCompleted) { this.onboardingCompleted = onboardingCompleted; }
}
