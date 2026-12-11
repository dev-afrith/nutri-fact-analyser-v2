package com.nutrifact.repository;

import com.nutrifact.entity.HealthProfile;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface HealthProfileRepository extends JpaRepository<HealthProfile, Long> {
    List<HealthProfile> findByUserIdOrderByIdAsc(Long userId);
    Optional<HealthProfile> findByIdAndUserId(Long id, Long userId);
}
