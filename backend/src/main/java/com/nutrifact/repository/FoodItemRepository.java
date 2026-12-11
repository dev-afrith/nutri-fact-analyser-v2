package com.nutrifact.repository;

import com.nutrifact.entity.FoodItem;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.Optional;

public interface FoodItemRepository extends JpaRepository<FoodItem, Long> {
    Optional<FoodItem> findFirstByBarcode(String barcode);
    Optional<FoodItem> findFirstByNameIgnoreCase(String name);

    @Query("SELECT f FROM FoodItem f WHERE " +
           "(:q IS NULL OR :q = '' OR LOWER(f.name) LIKE LOWER(CONCAT('%', :q, '%'))) AND " +
           "(:cat IS NULL OR :cat = '' OR LOWER(f.category) = LOWER(:cat))")
    Page<FoodItem> search(@Param("q") String q, @Param("cat") String category, Pageable pageable);
}
