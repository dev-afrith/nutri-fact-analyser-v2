package com.nutrifact.controller;

import com.nutrifact.entity.FoodItem;
import com.nutrifact.entity.ScanImage;
import com.nutrifact.exception.ApiException;
import com.nutrifact.repository.FoodItemRepository;
import com.nutrifact.repository.ScanImageRepository;
import com.nutrifact.service.ExternalFoodIntegrationService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.time.Duration;
import java.util.*;

@RestController
@RequestMapping("/api")
public class FoodScanController {

    private final FoodItemRepository foodRepo;
    private final ScanImageRepository scanImageRepo;
    private final ExternalFoodIntegrationService externalService;

    public FoodScanController(
            FoodItemRepository foodRepo,
            ScanImageRepository scanImageRepo,
            ExternalFoodIntegrationService externalService) {
        this.foodRepo = foodRepo;
        this.scanImageRepo = scanImageRepo;
        this.externalService = externalService;
    }

    @PostMapping("/scan/recognize")
    public Map<String, Object> recognize(
            @RequestParam("image") MultipartFile file,
            @RequestParam(value = "profileId", required = false) Long profileId) {
        if (file.isEmpty() || file.getSize() > 10 * 1024 * 1024) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Please upload a valid image under 10 MB.");
        }
        try {
            byte[] bytes = file.getBytes();
            String mime = file.getContentType() != null ? file.getContentType() : "image/jpeg";
            String persistedUrl = persistScanImage(bytes, mime, profileId);
            List<Map<String, Object>> detected = externalService.recognizeFoodImage(bytes, mime);
            return Map.of("detectedFoods", detected, "imageUrl", persistedUrl);
        } catch (ApiException e) {
            throw e;
        } catch (Exception e) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Could not read uploaded image.");
        }
    }

    @PostMapping("/scan/recognize-url")
    public Map<String, Object> recognizeUrl(@RequestBody Map<String, Object> body) {
        String url = body.get("imageUrl") != null ? String.valueOf(body.get("imageUrl")) : "";
        if (url.isBlank()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Image URL is required.");
        }
        Long profileId = body.get("profileId") instanceof Number n ? n.longValue() : null;
        byte[] bytes = externalService.fetchSafePublicImage(url);
        String persistedUrl = persistScanImage(bytes, "image/jpeg", profileId);
        List<Map<String, Object>> detected = externalService.recognizeFoodImage(bytes, "image/jpeg");
        return Map.of("detectedFoods", detected, "imageUrl", persistedUrl);
    }

    @GetMapping("/scan-images/{token}")
    public ResponseEntity<byte[]> getScanImage(@PathVariable String token) {
        ScanImage img = scanImageRepo.findByToken(token)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Scan image not found."));
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(img.getMimeType()))
                .cacheControl(CacheControl.maxAge(Duration.ofDays(1)).cachePublic())
                .body(img.getImageData());
    }

    private String persistScanImage(byte[] bytes, String mimeType, Long profileId) {
        ScanImage img = new ScanImage();
        img.setToken(UUID.randomUUID().toString().replace("-", ""));
        img.setProfileId(profileId);
        img.setMimeType(mimeType);
        img.setImageData(bytes);
        scanImageRepo.save(img);
        return "/api/scan-images/" + img.getToken();
    }

    @PostMapping("/scan/ocr-parse")
    public Map<String, Object> parseOcr(@RequestBody Map<String, String> body) {
        return externalService.parseOcrLabelText(body.getOrDefault("rawText", ""));
    }

    @GetMapping("/foods/explore")
    public Map<String, Object> explore(
            @RequestParam(required = false, defaultValue = "") String category,
            @RequestParam(defaultValue = "0") int page) {
        Page<FoodItem> res = foodRepo.search("", category, PageRequest.of(page, 12));
        return Map.of("items", res.getContent(), "hasMore", res.hasNext(), "total", res.getTotalElements());
    }

    @GetMapping("/foods/search")
    public Map<String, Object> search(
            @RequestParam(required = false, defaultValue = "") String q,
            @RequestParam(required = false, defaultValue = "") String category,
            @RequestParam(defaultValue = "0") int page) {
        Page<FoodItem> local = foodRepo.search(q, category, PageRequest.of(page, 12));
        List<FoodItem> combined = new ArrayList<>(local.getContent());
        if (q != null && q.trim().length() >= 2 && page == 0 && combined.size() < 5) {
            List<FoodItem> usda = externalService.searchUsdaFoods(q.trim());
            Set<String> seen = new HashSet<>();
            for (FoodItem item : combined) {
                seen.add(item.getName().toLowerCase());
            }
            for (FoodItem u : usda) {
                if (category != null && !category.isBlank() && !category.equalsIgnoreCase(u.getCategory())) {
                    continue;
                }
                if (seen.add(u.getName().toLowerCase())) {
                    combined.add(u);
                }
            }
        }
        return Map.of("items", combined, "hasMore", local.hasNext());
    }

    @GetMapping("/foods/barcode/{barcode}")
    public FoodItem barcode(@PathVariable String barcode) {
        return foodRepo.findFirstByBarcode(barcode)
                .or(() -> externalService.lookupOpenFoodFactsBarcode(barcode))
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND,
                        "Product not found for barcode " + barcode + ". Try Label OCR or Manual Search."));
    }
}
