package com.nutrifact.controller;

import com.nutrifact.entity.HealthProfile;
import com.nutrifact.entity.HydrationEntry;
import com.nutrifact.exception.ApiException;
import com.nutrifact.repository.HealthProfileRepository;
import com.nutrifact.repository.HydrationEntryRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/hydration")
public class HydrationController {

    private final HydrationEntryRepository hydrationRepo;
    private final HealthProfileRepository profileRepo;

    public HydrationController(HydrationEntryRepository hydrationRepo, HealthProfileRepository profileRepo) {
        this.hydrationRepo = hydrationRepo;
        this.profileRepo = profileRepo;
    }

    @GetMapping
    public Map<String, Object> getDaily(
            Authentication auth,
            @RequestParam Long profileId,
            @RequestParam(required = false) String date) {
        Long userId = (Long) auth.getPrincipal();
        HealthProfile profile = profileRepo.findByIdAndUserId(profileId, userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Profile not found."));
        LocalDate localDate = (date != null && !date.isBlank()) ? LocalDate.parse(date) : LocalDate.now();
        return buildSummary(profile, localDate);
    }

    @PostMapping
    public Map<String, Object> add(Authentication auth, @RequestBody Map<String, Object> body) {
        Long userId = (Long) auth.getPrincipal();
        Long profileId = ((Number) body.get("profileId")).longValue();
        int amountMl = ((Number) body.get("amountMl")).intValue();
        if (amountMl < 10 || amountMl > 2000) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Amount must be between 10 ml and 2000 ml.");
        }
        HealthProfile profile = profileRepo.findByIdAndUserId(profileId, userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Profile not found."));
        LocalDate localDate = body.get("localDate") != null
                ? LocalDate.parse(String.valueOf(body.get("localDate")))
                : LocalDate.now();

        HydrationEntry entry = new HydrationEntry();
        entry.setProfileId(profileId);
        entry.setAmountMl(amountMl);
        entry.setLocalDate(localDate);
        hydrationRepo.save(entry);
        return buildSummary(profile, localDate);
    }

    @DeleteMapping("/{entryId}")
    public Map<String, Object> undo(
            Authentication auth,
            @PathVariable Long entryId,
            @RequestParam Long profileId) {
        Long userId = (Long) auth.getPrincipal();
        HealthProfile profile = profileRepo.findByIdAndUserId(profileId, userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Profile not found."));
        HydrationEntry entry = hydrationRepo.findByIdAndProfileId(entryId, profileId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Hydration entry not found."));
        LocalDate date = entry.getLocalDate();
        hydrationRepo.delete(entry);
        return buildSummary(profile, date);
    }

    private Map<String, Object> buildSummary(HealthProfile profile, LocalDate date) {
        List<HydrationEntry> entries = hydrationRepo.findByProfileIdAndLocalDateOrderByLoggedAtDesc(profile.getId(), date);
        int consumed = entries.stream().mapToInt(HydrationEntry::getAmountMl).sum();
        List<Map<String, Object>> entryDtos = entries.stream()
                .map(e -> Map.<String, Object>of("id", e.getId(), "amountMl", e.getAmountMl(), "loggedAt", e.getLoggedAt()))
                .toList();
        return Map.of(
                "consumedMl", consumed,
                "targetMl", profile.getDailyWaterTargetMl(),
                "localDate", date.toString(),
                "entries", entryDtos
        );
    }
}
