package com.nutrifact.service;

import com.nutrifact.entity.FoodItem;
import com.nutrifact.entity.ScanRecord;
import com.nutrifact.repository.FoodItemRepository;
import com.nutrifact.repository.ScanRecordRepository;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Optional;

@Component
@Profile("!test")
public class HistoryRepairRunner implements ApplicationRunner {

    private final ScanRecordRepository scanRepo;
    private final FoodItemRepository foodRepo;

    public HistoryRepairRunner(ScanRecordRepository scanRepo, FoodItemRepository foodRepo) {
        this.scanRepo = scanRepo;
        this.foodRepo = foodRepo;
    }

    @Override
    public void run(ApplicationArguments args) {
        List<ScanRecord> records = scanRepo.findAll();
        for (ScanRecord rec : records) {
            String url = rec.getImageUrl();
            boolean broken = url == null || url.isBlank() || url.startsWith("blob:");
            if (broken && rec.getFoodName() != null) {
                Optional<FoodItem> match = foodRepo.findFirstByNameIgnoreCase(rec.getFoodName().trim());
                if (match.isPresent() && match.get().getImageUrl() != null) {
                    rec.setImageUrl(match.get().getImageUrl());
                    scanRepo.save(rec);
                } else if (url != null && url.startsWith("blob:")) {
                    rec.setImageUrl(null);
                    scanRepo.save(rec);
                }
            }
        }
    }
}
