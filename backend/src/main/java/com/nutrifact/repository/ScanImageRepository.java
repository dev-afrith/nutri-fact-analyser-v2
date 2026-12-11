package com.nutrifact.repository;

import com.nutrifact.entity.ScanImage;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface ScanImageRepository extends JpaRepository<ScanImage, Long> {
    Optional<ScanImage> findByToken(String token);
}
