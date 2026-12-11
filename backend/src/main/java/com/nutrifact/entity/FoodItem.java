package com.nutrifact.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "food_items")
public class FoodItem {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 180)
    private String name;

    @Column(nullable = false, length = 80)
    private String category;

    @Column(name = "region_tag", length = 80)
    private String regionTag;

    @Column(name = "is_packaged", nullable = false)
    private boolean packaged = false;

    private String barcode;
    private String brand;

    @Column(name = "image_url", length = 512)
    private String imageUrl;

    @Column(name = "data_source", nullable = false, length = 80)
    private String dataSource = "Database reference";

    @Column(name = "calories_per_100g")
    private Double caloriesPer100g;

    @Column(name = "protein_per_100g")
    private Double proteinPer100g;

    @Column(name = "carbs_per_100g")
    private Double carbsPer100g;

    @Column(name = "fat_per_100g")
    private Double fatPer100g;

    @Column(name = "saturated_fat_per_100g")
    private Double saturatedFatPer100g;

    @Column(name = "sugar_per_100g")
    private Double sugarPer100g;

    @Column(name = "fibre_per_100g")
    private Double fibrePer100g;

    @Column(name = "sodium_mg_per_100g")
    private Double sodiumMgPer100g;

    @Column(name = "potassium_mg_per_100g")
    private Double potassiumMgPer100g;

    @Column(name = "calcium_mg_per_100g")
    private Double calciumMgPer100g;

    @Column(name = "iron_mg_per_100g")
    private Double ironMgPer100g;

    @Column(name = "vitamin_c_mg_per_100g")
    private Double vitaminCMgPer100g;

    @Column(name = "allergen_tags")
    private String allergenTags;

    @Column(name = "dietary_tags")
    private String dietaryTags;

    @Column(name = "ingredients_text", columnDefinition = "TEXT")
    private String ingredientsText;

    public Long getId() { return id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
    public String getRegionTag() { return regionTag; }
    public void setRegionTag(String regionTag) { this.regionTag = regionTag; }
    public boolean isPackaged() { return packaged; }
    public void setPackaged(boolean packaged) { this.packaged = packaged; }
    public String getBarcode() { return barcode; }
    public void setBarcode(String barcode) { this.barcode = barcode; }
    public String getBrand() { return brand; }
    public void setBrand(String brand) { this.brand = brand; }
    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }
    public String getDataSource() { return dataSource; }
    public void setDataSource(String dataSource) { this.dataSource = dataSource; }
    public Double getCaloriesPer100g() { return caloriesPer100g; }
    public void setCaloriesPer100g(Double v) { this.caloriesPer100g = v; }
    public Double getProteinPer100g() { return proteinPer100g; }
    public void setProteinPer100g(Double v) { this.proteinPer100g = v; }
    public Double getCarbsPer100g() { return carbsPer100g; }
    public void setCarbsPer100g(Double v) { this.carbsPer100g = v; }
    public Double getFatPer100g() { return fatPer100g; }
    public void setFatPer100g(Double v) { this.fatPer100g = v; }
    public Double getSaturatedFatPer100g() { return saturatedFatPer100g; }
    public void setSaturatedFatPer100g(Double v) { this.saturatedFatPer100g = v; }
    public Double getSugarPer100g() { return sugarPer100g; }
    public void setSugarPer100g(Double v) { this.sugarPer100g = v; }
    public Double getFibrePer100g() { return fibrePer100g; }
    public void setFibrePer100g(Double v) { this.fibrePer100g = v; }
    public Double getSodiumMgPer100g() { return sodiumMgPer100g; }
    public void setSodiumMgPer100g(Double v) { this.sodiumMgPer100g = v; }
    public Double getPotassiumMgPer100g() { return potassiumMgPer100g; }
    public void setPotassiumMgPer100g(Double v) { this.potassiumMgPer100g = v; }
    public Double getCalciumMgPer100g() { return calciumMgPer100g; }
    public void setCalciumMgPer100g(Double v) { this.calciumMgPer100g = v; }
    public Double getIronMgPer100g() { return ironMgPer100g; }
    public void setIronMgPer100g(Double v) { this.ironMgPer100g = v; }
    public Double getVitaminCMgPer100g() { return vitaminCMgPer100g; }
    public void setVitaminCMgPer100g(Double v) { this.vitaminCMgPer100g = v; }
    public String getAllergenTags() { return allergenTags; }
    public void setAllergenTags(String allergenTags) { this.allergenTags = allergenTags; }
    public String getDietaryTags() { return dietaryTags; }
    public void setDietaryTags(String dietaryTags) { this.dietaryTags = dietaryTags; }
    public String getIngredientsText() { return ingredientsText; }
    public void setIngredientsText(String ingredientsText) { this.ingredientsText = ingredientsText; }
}
