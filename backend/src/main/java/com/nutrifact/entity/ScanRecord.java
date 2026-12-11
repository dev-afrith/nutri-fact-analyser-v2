package com.nutrifact.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "scan_records")
public class ScanRecord {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "profile_id", nullable = false)
    private Long profileId;

    @Column(name = "food_name", nullable = false, length = 180)
    private String foodName;

    private String category;

    @Column(name = "image_url", length = 512)
    private String imageUrl;

    @Column(name = "serving_grams", nullable = false)
    private Double servingGrams = 100.0;

    @Column(name = "serving_description", length = 120)
    private String servingDescription;

    @Column(name = "data_source", nullable = false, length = 80)
    private String dataSource;

    @Column(name = "suitability_status", nullable = false, length = 30)
    private String suitabilityStatus;

    @Column(name = "suitability_reason", columnDefinition = "TEXT")
    private String suitabilityReason;

    @Column(name = "allergy_response", length = 20)
    private String allergyResponse;

    @Column(name = "is_packaged", nullable = false)
    private boolean packaged = false;

    private String barcode;
    private String brand;

    @Column(name = "calories_kcal")
    private Double caloriesKcal;

    @Column(name = "protein_g")
    private Double proteinG;

    @Column(name = "carbs_g")
    private Double carbsG;

    @Column(name = "fat_g")
    private Double fatG;

    @Column(name = "saturated_fat_g")
    private Double saturatedFatG;

    @Column(name = "sugar_g")
    private Double sugarG;

    @Column(name = "fibre_g")
    private Double fibreG;

    @Column(name = "sodium_mg")
    private Double sodiumMg;

    @Column(name = "potassium_mg")
    private Double potassiumMg;

    @Column(name = "calcium_mg")
    private Double calciumMg;

    @Column(name = "iron_mg")
    private Double ironMg;

    @Column(name = "vitamin_c_mg")
    private Double vitaminCMg;

    @Column(name = "is_favourite", nullable = false)
    private boolean favourite = false;

    @Column(name = "scanned_at", nullable = false)
    private Instant scannedAt = Instant.now();

    public Long getId() { return id; }
    public Long getProfileId() { return profileId; }
    public void setProfileId(Long profileId) { this.profileId = profileId; }
    public String getFoodName() { return foodName; }
    public void setFoodName(String foodName) { this.foodName = foodName; }
    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }
    public Double getServingGrams() { return servingGrams; }
    public void setServingGrams(Double servingGrams) { this.servingGrams = servingGrams; }
    public String getServingDescription() { return servingDescription; }
    public void setServingDescription(String servingDescription) { this.servingDescription = servingDescription; }
    public String getDataSource() { return dataSource; }
    public void setDataSource(String dataSource) { this.dataSource = dataSource; }
    public String getSuitabilityStatus() { return suitabilityStatus; }
    public void setSuitabilityStatus(String suitabilityStatus) { this.suitabilityStatus = suitabilityStatus; }
    public String getSuitabilityReason() { return suitabilityReason; }
    public void setSuitabilityReason(String suitabilityReason) { this.suitabilityReason = suitabilityReason; }
    public String getAllergyResponse() { return allergyResponse; }
    public void setAllergyResponse(String allergyResponse) { this.allergyResponse = allergyResponse; }
    public boolean isPackaged() { return packaged; }
    public void setPackaged(boolean packaged) { this.packaged = packaged; }
    public String getBarcode() { return barcode; }
    public void setBarcode(String barcode) { this.barcode = barcode; }
    public String getBrand() { return brand; }
    public void setBrand(String brand) { this.brand = brand; }
    public Double getCaloriesKcal() { return caloriesKcal; }
    public void setCaloriesKcal(Double v) { this.caloriesKcal = v; }
    public Double getProteinG() { return proteinG; }
    public void setProteinG(Double v) { this.proteinG = v; }
    public Double getCarbsG() { return carbsG; }
    public void setCarbsG(Double v) { this.carbsG = v; }
    public Double getFatG() { return fatG; }
    public void setFatG(Double v) { this.fatG = v; }
    public Double getSaturatedFatG() { return saturatedFatG; }
    public void setSaturatedFatG(Double v) { this.saturatedFatG = v; }
    public Double getSugarG() { return sugarG; }
    public void setSugarG(Double v) { this.sugarG = v; }
    public Double getFibreG() { return fibreG; }
    public void setFibreG(Double v) { this.fibreG = v; }
    public Double getSodiumMg() { return sodiumMg; }
    public void setSodiumMg(Double v) { this.sodiumMg = v; }
    public Double getPotassiumMg() { return potassiumMg; }
    public void setPotassiumMg(Double v) { this.potassiumMg = v; }
    public Double getCalciumMg() { return calciumMg; }
    public void setCalciumMg(Double v) { this.calciumMg = v; }
    public Double getIronMg() { return ironMg; }
    public void setIronMg(Double v) { this.ironMg = v; }
    public Double getVitaminCMg() { return vitaminCMg; }
    public void setVitaminCMg(Double v) { this.vitaminCMg = v; }
    public boolean isFavourite() { return favourite; }
    public void setFavourite(boolean favourite) { this.favourite = favourite; }
    public Instant getScannedAt() { return scannedAt; }
    public void setScannedAt(Instant scannedAt) { this.scannedAt = scannedAt; }
}
