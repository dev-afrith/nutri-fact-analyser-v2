package com.nutrifact.repository;

import com.nutrifact.entity.SavedAlternative;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface SavedAlternativeRepository extends JpaRepository<SavedAlternative, Long> {
    List<SavedAlternative> findByProfileIdOrderBySavedAtDesc(Long profileId);
}
