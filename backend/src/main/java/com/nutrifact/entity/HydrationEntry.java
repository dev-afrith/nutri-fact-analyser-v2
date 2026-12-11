package com.nutrifact.entity;

import jakarta.persistence.*;
import java.time.Instant;
import java.time.LocalDate;

@Entity
@Table(name = "hydration_entries")
public class HydrationEntry {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "profile_id", nullable = false)
    private Long profileId;

    @Column(name = "amount_ml", nullable = false)
    private Integer amountMl;

    @Column(name = "local_date", nullable = false)
    private LocalDate localDate;

    @Column(name = "logged_at", nullable = false)
    private Instant loggedAt = Instant.now();

    public Long getId() { return id; }
    public Long getProfileId() { return profileId; }
    public void setProfileId(Long profileId) { this.profileId = profileId; }
    public Integer getAmountMl() { return amountMl; }
    public void setAmountMl(Integer amountMl) { this.amountMl = amountMl; }
    public LocalDate getLocalDate() { return localDate; }
    public void setLocalDate(LocalDate localDate) { this.localDate = localDate; }
    public Instant getLoggedAt() { return loggedAt; }
}
