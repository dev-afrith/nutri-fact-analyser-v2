package com.nutrifact.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "saved_alternatives")
public class SavedAlternative {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "profile_id", nullable = false)
    private Long profileId;

    @Column(name = "original_food_name", nullable = false)
    private String originalFoodName;

    @Column(name = "alternative_food_name", nullable = false)
    private String alternativeFoodName;

    @Column(name = "equivalent_serving_grams")
    private Double equivalentServingGrams;

    @Column(columnDefinition = "TEXT")
    private String reason;

    @Column(name = "data_source")
    private String dataSource;

    @Column(name = "image_url", length = 512)
    private String imageUrl;

    @Column(name = "saved_at", nullable = false)
    private Instant savedAt = Instant.now();

    public Long getId() { return id; }
    public Long getProfileId() { return profileId; }
    public void setProfileId(Long profileId) { this.profileId = profileId; }
    public String getOriginalFoodName() { return originalFoodName; }
    public void setOriginalFoodName(String originalFoodName) { this.originalFoodName = originalFoodName; }
    public String getAlternativeFoodName() { return alternativeFoodName; }
    public void setAlternativeFoodName(String alternativeFoodName) { this.alternativeFoodName = alternativeFoodName; }
    public Double getEquivalentServingGrams() { return equivalentServingGrams; }
    public void setEquivalentServingGrams(Double equivalentServingGrams) { this.equivalentServingGrams = equivalentServingGrams; }
    public String getReason() { return reason; }
    public void setReason(String reason) { this.reason = reason; }
    public String getDataSource() { return dataSource; }
    public void setDataSource(String dataSource) { this.dataSource = dataSource; }
    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }
    public Instant getSavedAt() { return savedAt; }
}
