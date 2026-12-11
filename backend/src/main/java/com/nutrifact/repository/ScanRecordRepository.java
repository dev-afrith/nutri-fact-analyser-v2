package com.nutrifact.repository;

import com.nutrifact.entity.ScanRecord;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.Optional;

public interface ScanRecordRepository extends JpaRepository<ScanRecord, Long> {
    Optional<ScanRecord> findByIdAndProfileId(Long id, Long profileId);

    @Query("SELECT s FROM ScanRecord s WHERE s.profileId = :profileId " +
           "AND (:search IS NULL OR :search = '' OR LOWER(s.foodName) LIKE LOWER(CONCAT('%', :search, '%'))) " +
           "AND (:suit IS NULL OR :suit = '' OR s.suitabilityStatus = :suit) " +
           "ORDER BY s.scannedAt DESC")
    Page<ScanRecord> findFiltered(@Param("profileId") Long profileId,
                                  @Param("search") String search,
                                  @Param("suit") String suitability,
                                  Pageable pageable);
}
