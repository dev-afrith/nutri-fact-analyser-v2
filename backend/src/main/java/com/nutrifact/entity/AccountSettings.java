package com.nutrifact.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "account_settings")
public class AccountSettings {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false, unique = true)
    private Long userId;

    @Column(nullable = false, length = 20)
    private String theme = "system";

    @Column(name = "hydration_reminders_enabled", nullable = false)
    private boolean hydrationRemindersEnabled = true;

    @Column(name = "reminder_interval_minutes", nullable = false)
    private int reminderIntervalMinutes = 120;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt = Instant.now();

    @PreUpdate
    public void preUpdate() { this.updatedAt = Instant.now(); }

    public Long getId() { return id; }
    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public String getTheme() { return theme; }
    public void setTheme(String theme) { this.theme = theme; }
    public boolean isHydrationRemindersEnabled() { return hydrationRemindersEnabled; }
    public void setHydrationRemindersEnabled(boolean v) { this.hydrationRemindersEnabled = v; }
    public int getReminderIntervalMinutes() { return reminderIntervalMinutes; }
    public void setReminderIntervalMinutes(int m) { this.reminderIntervalMinutes = m; }
}
