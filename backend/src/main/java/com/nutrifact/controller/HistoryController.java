package com.nutrifact.controller;

import com.nutrifact.entity.AccountSettings;
import com.nutrifact.entity.HealthProfile;
import com.nutrifact.entity.SavedAlternative;
import com.nutrifact.entity.ScanRecord;
import com.nutrifact.exception.ApiException;
import com.nutrifact.repository.AccountSettingsRepository;
import com.nutrifact.repository.HealthProfileRepository;
import com.nutrifact.repository.SavedAlternativeRepository;
import com.nutrifact.repository.ScanRecordRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api")
public class HistoryController {

    private final ScanRecordRepository scanRepo;
    private final SavedAlternativeRepository savedAltRepo;
    private final HealthProfileRepository profileRepo;
    private final AccountSettingsRepository settingsRepo;

    public HistoryController(
            ScanRecordRepository scanRepo,
            SavedAlternativeRepository savedAltRepo,
            HealthProfileRepository profileRepo,
            AccountSettingsRepository settingsRepo) {
        this.scanRepo = scanRepo;
        this.savedAltRepo = savedAltRepo;
        this.profileRepo = profileRepo;
        this.settingsRepo = settingsRepo;
    }

    @GetMapping("/health")
    public Map<String, String> health() {
        return Map.of("status", "UP", "service", "nutri-fact-analyser");
    }

    @GetMapping("/history")
    public Map<String, Object> listHistory(
            Authentication auth,
            @RequestParam Long profileId,
            @RequestParam(required = false, defaultValue = "") String search,
            @RequestParam(required = false, defaultValue = "") String suitability,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        verifyProfileOwnership(auth, profileId);
        Page<ScanRecord> res = scanRepo.findFiltered(profileId, search, suitability, PageRequest.of(page, size));
        return Map.of("items", res.getContent(), "hasMore", res.hasNext(), "total", res.getTotalElements());
    }

    @PostMapping("/history")
    @ResponseStatus(HttpStatus.CREATED)
    @SuppressWarnings("unchecked")
    public ScanRecord saveScan(Authentication auth, @RequestBody Map<String, Object> body) {
        Long profileId = ((Number) body.get("profileId")).longValue();
        verifyProfileOwnership(auth, profileId);

        ScanRecord rec = new ScanRecord();
        rec.setProfileId(profileId);
        rec.setFoodName(String.valueOf(body.get("foodName")));
        rec.setCategory(body.get("category") != null ? String.valueOf(body.get("category")) : "Food");
        rec.setImageUrl(body.get("imageUrl") != null ? String.valueOf(body.get("imageUrl")) : null);
        rec.setServingGrams(body.get("servingGrams") instanceof Number n ? n.doubleValue() : 100.0);
        rec.setServingDescription(body.get("servingDescription") != null ? String.valueOf(body.get("servingDescription")) : "100 g");
        rec.setDataSource(String.valueOf(body.getOrDefault("dataSource", "Database reference")));
        rec.setSuitabilityStatus(String.valueOf(body.getOrDefault("suitabilityStatus", "INSUFFICIENT")));
        rec.setSuitabilityReason(body.get("suitabilityReason") != null ? String.valueOf(body.get("suitabilityReason")) : null);
        rec.setAllergyResponse(body.get("allergyResponse") != null ? String.valueOf(body.get("allergyResponse")) : null);
        rec.setPackaged(Boolean.TRUE.equals(body.get("isPackaged")));
        rec.setBarcode(body.get("barcode") != null ? String.valueOf(body.get("barcode")) : null);
        rec.setBrand(body.get("brand") != null ? String.valueOf(body.get("brand")) : null);

        if (body.get("nutrients") instanceof Map<?, ?> n) {
            rec.setCaloriesKcal(num(n.get("caloriesKcal")));
            rec.setProteinG(num(n.get("proteinG")));
            rec.setCarbsG(num(n.get("carbsG")));
            rec.setFatG(num(n.get("fatG")));
            rec.setSaturatedFatG(num(n.get("saturatedFatG")));
            rec.setSugarG(num(n.get("sugarG")));
            rec.setFibreG(num(n.get("fibreG")));
            rec.setSodiumMg(num(n.get("sodiumMg")));
            rec.setPotassiumMg(num(n.get("potassiumMg")));
            rec.setCalciumMg(num(n.get("calciumMg")));
            rec.setIronMg(num(n.get("ironMg")));
            rec.setVitaminCMg(num(n.get("vitaminCMg")));
        }

        return scanRepo.save(rec);
    }

    @GetMapping("/history/{id}")
    public Map<String, Object> getScan(Authentication auth, @PathVariable Long id, @RequestParam Long profileId) {
        verifyProfileOwnership(auth, profileId);
        ScanRecord rec = scanRepo.findByIdAndProfileId(id, profileId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Scan record not found."));

        Map<String, Double> nutrients = new LinkedHashMap<>();
        nutrients.put("caloriesKcal", rec.getCaloriesKcal());
        nutrients.put("proteinG", rec.getProteinG());
        nutrients.put("carbsG", rec.getCarbsG());
        nutrients.put("fatG", rec.getFatG());
        nutrients.put("saturatedFatG", rec.getSaturatedFatG());
        nutrients.put("sugarG", rec.getSugarG());
        nutrients.put("fibreG", rec.getFibreG());
        nutrients.put("sodiumMg", rec.getSodiumMg());
        nutrients.put("potassiumMg", rec.getPotassiumMg());
        nutrients.put("calciumMg", rec.getCalciumMg());
        nutrients.put("ironMg", rec.getIronMg());
        nutrients.put("vitaminCMg", rec.getVitaminCMg());

        Map<String, Object> out = new LinkedHashMap<>();
        out.put("id", rec.getId());
        out.put("foodName", rec.getFoodName());
        out.put("category", rec.getCategory());
        out.put("imageUrl", rec.getImageUrl());
        out.put("servingGrams", rec.getServingGrams());
        out.put("dataSource", rec.getDataSource());
        out.put("suitabilityStatus", rec.getSuitabilityStatus());
        out.put("suitabilityReason", rec.getSuitabilityReason());
        out.put("allergyResponse", rec.getAllergyResponse());
        out.put("isPackaged", rec.isPackaged());
        out.put("barcode", rec.getBarcode());
        out.put("brand", rec.getBrand());
        out.put("nutrients", nutrients);
        out.put("dailyPercentages", Map.of());
        return out;
    }

    @DeleteMapping("/history/{id}")
    public Map<String, String> deleteScan(Authentication auth, @PathVariable Long id, @RequestParam Long profileId) {
        verifyProfileOwnership(auth, profileId);
        ScanRecord rec = scanRepo.findByIdAndProfileId(id, profileId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Scan record not found."));
        scanRepo.delete(rec);
        return Map.of("message", "Scan deleted.");
    }

    @PostMapping("/favourites/toggle")
    public Map<String, Object> toggleFavourite(Authentication auth, @RequestParam Long profileId, @RequestBody Map<String, Long> body) {
        verifyProfileOwnership(auth, profileId);
        Long scanId = body.get("scanId");
        ScanRecord rec = scanRepo.findByIdAndProfileId(scanId, profileId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Scan record not found."));
        rec.setFavourite(!rec.isFavourite());
        scanRepo.save(rec);
        return Map.of("id", rec.getId(), "favourite", rec.isFavourite());
    }

    @GetMapping("/saved-alternatives")
    public Map<String, Object> listSavedAlternatives(Authentication auth, @RequestParam Long profileId) {
        verifyProfileOwnership(auth, profileId);
        return Map.of("items", savedAltRepo.findByProfileIdOrderBySavedAtDesc(profileId));
    }

    @PostMapping("/saved-alternatives")
    @ResponseStatus(HttpStatus.CREATED)
    public SavedAlternative saveAlternative(Authentication auth, @RequestParam Long profileId, @RequestBody Map<String, Object> body) {
        verifyProfileOwnership(auth, profileId);
        SavedAlternative sa = new SavedAlternative();
        sa.setProfileId(profileId);
        sa.setOriginalFoodName(String.valueOf(body.get("originalFoodName")));
        sa.setAlternativeFoodName(String.valueOf(body.get("alternativeFoodName")));
        sa.setEquivalentServingGrams(num(body.get("equivalentServingGrams")));
        sa.setReason(body.get("reason") != null ? String.valueOf(body.get("reason")) : null);
        sa.setDataSource(body.get("dataSource") != null ? String.valueOf(body.get("dataSource")) : null);
        sa.setImageUrl(body.get("imageUrl") != null ? String.valueOf(body.get("imageUrl")) : null);
        return savedAltRepo.save(sa);
    }

    @GetMapping("/settings")
    public AccountSettings getSettings(Authentication auth) {
        Long userId = (Long) auth.getPrincipal();
        return settingsRepo.findByUserId(userId).orElseGet(() -> {
            AccountSettings s = new AccountSettings();
            s.setUserId(userId);
            return settingsRepo.save(s);
        });
    }

    @PutMapping("/settings")
    public AccountSettings updateSettings(Authentication auth, @RequestBody Map<String, Object> body) {
        AccountSettings s = getSettings(auth);
        if (body.get("theme") != null) s.setTheme(String.valueOf(body.get("theme")));
        if (body.get("hydrationRemindersEnabled") instanceof Boolean b) s.setHydrationRemindersEnabled(b);
        return settingsRepo.save(s);
    }

    private HealthProfile verifyProfileOwnership(Authentication auth, Long profileId) {
        Long userId = (Long) auth.getPrincipal();
        return profileRepo.findByIdAndUserId(profileId, userId)
                .orElseThrow(() -> new ApiException(HttpStatus.FORBIDDEN, "Profile does not belong to current user."));
    }

    private Double num(Object o) {
        return o instanceof Number n ? n.doubleValue() : null;
    }
}
