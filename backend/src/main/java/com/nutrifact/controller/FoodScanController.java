package com.nutrifact.controller;

import com.nutrifact.entity.FoodItem;
import com.nutrifact.exception.ApiException;
import com.nutrifact.repository.FoodItemRepository;
import com.nutrifact.service.ExternalFoodIntegrationService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.*;

@RestController
@RequestMapping("/api")
public class FoodScanController {

    private final FoodItemRepository foodRepo;
    private final ExternalFoodIntegrationService externalService;

    public FoodScanController(FoodItemRepository foodRepo, ExternalFoodIntegrationService externalService) {
        this.foodRepo = foodRepo;
        this.externalService = externalService;
    }

    @PostMapping("/scan/recognize")
    public Map<String, Object> recognize(@RequestParam("image") MultipartFile file) {
        if (file.isEmpty() || file.getSize() > 10 * 1024 * 1024) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Please upload a valid image under 10 MB.");
        }
        try {
            List<Map<String, Object>> detected = externalService.recognizeFoodImage(file.getBytes(), file.getContentType());
            return Map.of("detectedFoods", detected);
        } catch (ApiException e) {
            throw e;
        } catch (Exception e) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Could not read uploaded image.");
        }
    }

    @PostMapping("/scan/recognize-url")
    public Map<String, Object> recognizeUrl(@RequestBody Map<String, String> body) {
        String url = body.get("imageUrl");
        if (url == null || url.isBlank()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Image URL is required.");
        }
        byte[] bytes = externalService.fetchSafePublicImage(url);
        List<Map<String, Object>> detected = externalService.recognizeFoodImage(bytes, "image/jpeg");
        return Map.of("detectedFoods", detected);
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
        if (combined.isEmpty() && q != null && q.trim().length() >= 2 && page == 0) {
            List<FoodItem> usda = externalService.searchUsdaFoods(q.trim());
            combined.addAll(usda);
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
