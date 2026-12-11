CREATE TABLE scan_images (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    token VARCHAR(64) NOT NULL UNIQUE,
    profile_id BIGINT,
    mime_type VARCHAR(64) NOT NULL DEFAULT 'image/jpeg',
    image_data MEDIUMBLOB NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_scan_img_token (token),
    INDEX idx_scan_img_profile (profile_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO food_items (
    name, category, region_tag, is_packaged, data_source, image_url,
    calories_per_100g, protein_per_100g, carbs_per_100g, fat_per_100g, saturated_fat_per_100g,
    sugar_per_100g, fibre_per_100g, sodium_mg_per_100g, potassium_mg_per_100g, calcium_mg_per_100g,
    iron_mg_per_100g, vitamin_c_mg_per_100g, allergen_tags, dietary_tags
) VALUES
('Plain Drinking Water', 'Water', 'Global', FALSE, 'Database reference (USDA)', '/images/foods/water.jpg', 0, 0, 0, 0, 0, 0, 0, 4, 0, 3, 0, 0, '', 'vegan,vegetarian,gluten-free,dairy-free'),
('Mineral Water', 'Water', 'Global', FALSE, 'Database reference (USDA)', '/images/foods/water.jpg', 0, 0, 0, 0, 0, 0, 0, 2, 0, 10, 0, 0, '', 'vegan,vegetarian,gluten-free,dairy-free'),
('Sparkling Water (Unsweetened)', 'Water', 'Global', FALSE, 'Database reference (USDA)', '/images/foods/water.jpg', 0, 0, 0, 0, 0, 0, 0, 2, 0, 1, 0, 0, '', 'vegan,vegetarian,gluten-free,dairy-free'),
('Coconut Water', 'Beverages', 'Tamil Nadu,India', FALSE, 'Database reference (USDA)', '/images/foods/water.jpg', 19, 0.72, 3.71, 0.2, 0.18, 2.61, 1.1, 105, 250, 24, 0.29, 2.4, '', 'vegan,vegetarian,gluten-free,dairy-free'),
('Vegetable Biryani', 'Cooked Meals', 'India,Tamil Nadu', FALSE, 'Database reference (IFCT/Estimate)', '/images/foods/biryani.jpg', 148, 3.2, 24.5, 4.1, 0.8, 1.4, 2.1, 310, 145, 28, 1.1, 3.2, '', 'vegan,vegetarian,gluten-free,dairy-free'),
('Chicken Biryani', 'Cooked Meals', 'India,Tamil Nadu', FALSE, 'Database reference (Estimate)', '/images/foods/biryani.jpg', 178, 9.6, 21.4, 5.8, 1.4, 1.1, 1.3, 340, 175, 22, 1.2, 2.0, '', 'gluten-free,dairy-free');
