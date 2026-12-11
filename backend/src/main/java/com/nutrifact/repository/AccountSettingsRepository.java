package com.nutrifact.repository;

import com.nutrifact.entity.AccountSettings;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface AccountSettingsRepository extends JpaRepository<AccountSettings, Long> {
    Optional<AccountSettings> findByUserId(Long userId);
}
