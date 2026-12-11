package com.nutrifact.repository;

import com.nutrifact.entity.HydrationEntry;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface HydrationEntryRepository extends JpaRepository<HydrationEntry, Long> {
    List<HydrationEntry> findByProfileIdAndLocalDateOrderByLoggedAtDesc(Long profileId, LocalDate localDate);
    Optional<HydrationEntry> findByIdAndProfileId(Long id, Long profileId);
}
