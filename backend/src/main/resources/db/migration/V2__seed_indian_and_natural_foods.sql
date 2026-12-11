INSERT INTO food_items (
    name, category, region_tag, is_packaged, data_source,
    calories_per_100g, protein_per_100g, carbs_per_100g, fat_per_100g, saturated_fat_per_100g,
    sugar_per_100g, fibre_per_100g, sodium_mg_per_100g, potassium_mg_per_100g, calcium_mg_per_100g,
    iron_mg_per_100g, vitamin_c_mg_per_100g, allergen_tags, dietary_tags
) VALUES
('Banana', 'Fruits', 'Global,Tamil Nadu', FALSE, 'Database reference (USDA)', 89, 1.09, 22.84, 0.33, 0.11, 12.23, 2.6, 1, 358, 5, 0.26, 8.7, 'banana', 'vegan,vegetarian,gluten-free,dairy-free'),
('Apple', 'Fruits', 'Global', FALSE, 'Database reference (USDA)', 52, 0.26, 13.81, 0.17, 0.03, 10.39, 2.4, 1, 107, 6, 0.12, 4.6, 'apple', 'vegan,vegetarian,gluten-free,dairy-free'),
('Guava', 'Fruits', 'Tamil Nadu,India', FALSE, 'Database reference (USDA)', 68, 2.55, 14.32, 0.95, 0.27, 8.92, 5.4, 2, 417, 18, 0.26, 228.3, '', 'vegan,vegetarian,gluten-free,dairy-free'),
('Papaya', 'Fruits', 'Tamil Nadu,India', FALSE, 'Database reference (USDA)', 43, 0.47, 10.82, 0.26, 0.08, 7.82, 1.7, 8, 182, 20, 0.25, 60.9, '', 'vegan,vegetarian,gluten-free,dairy-free'),
('Pomegranate', 'Fruits', 'India', FALSE, 'Database reference (USDA)', 83, 1.67, 18.7, 1.17, 0.12, 13.67, 4.0, 3, 236, 10, 0.3, 10.2, '', 'vegan,vegetarian,gluten-free,dairy-free'),
('Idli (Steamed)', 'Indian Foods', 'Tamil Nadu,South India', FALSE, 'Database reference (IFCT/Estimate)', 146, 4.6, 29.8, 0.7, 0.1, 0.8, 1.4, 210, 82, 18, 0.8, 0.0, '', 'vegan,vegetarian,gluten-free,dairy-free,south indian home-style'),
('Masala Dosa', 'Cooked Meals', 'Tamil Nadu,South India', FALSE, 'Database reference (Estimate)', 206, 4.8, 31.2, 6.8, 1.4, 1.5, 2.1, 340, 145, 24, 1.1, 2.5, '', 'vegetarian,gluten-free,south indian home-style'),
('Ven Pongal', 'Cooked Meals', 'Tamil Nadu,South India', FALSE, 'Database reference (Estimate)', 178, 4.4, 24.5, 6.9, 3.8, 0.6, 1.3, 295, 95, 28, 0.7, 0.0, 'milk,dairy', 'vegetarian,gluten-free,south indian home-style'),
('Ragi Porridge (Koozh)', 'Indian Foods', 'Tamil Nadu,South India', FALSE, 'Database reference (IFCT)', 92, 2.1, 19.6, 0.5, 0.1, 0.4, 3.2, 45, 118, 96, 1.3, 0.0, '', 'vegan,vegetarian,gluten-free,dairy-free,south indian home-style'),
('Steamed White Rice', 'Grains', 'Global,India', FALSE, 'Database reference (USDA)', 130, 2.69, 28.17, 0.28, 0.08, 0.05, 0.4, 1, 35, 10, 0.2, 0.0, '', 'vegan,vegetarian,gluten-free,dairy-free'),
('Sambar (Lentil Vegetable)', 'Cooked Meals', 'Tamil Nadu,South India', FALSE, 'Database reference (Estimate)', 74, 3.4, 10.6, 1.8, 0.3, 1.8, 2.9, 260, 185, 32, 1.1, 6.4, '', 'vegan,vegetarian,gluten-free,dairy-free,south indian home-style'),
('Moong Dal (Cooked)', 'Indian Foods', 'India', FALSE, 'Database reference (USDA)', 105, 7.02, 19.15, 0.38, 0.11, 2.0, 7.6, 2, 266, 27, 1.4, 1.0, '', 'vegan,vegetarian,gluten-free,dairy-free'),
('Spinach (Palak, Cooked)', 'Vegetables', 'Global,India', FALSE, 'Database reference (USDA)', 23, 2.97, 3.75, 0.26, 0.04, 0.43, 2.4, 70, 466, 136, 3.57, 9.8, '', 'vegan,vegetarian,gluten-free,dairy-free'),
('Curd (Plain Yogurt)', 'Dairy', 'Global,India', FALSE, 'Database reference (USDA)', 61, 3.47, 4.66, 3.25, 2.1, 4.66, 0.0, 46, 155, 121, 0.05, 0.5, 'milk,dairy,lactose', 'vegetarian,gluten-free'),
('Boiled Egg', 'Cooked Meals', 'Global', FALSE, 'Database reference (USDA)', 155, 12.58, 1.12, 10.61, 3.27, 1.12, 0.0, 124, 126, 50, 1.19, 0.0, 'eggs', 'eggetarian,gluten-free,dairy-free'),
('Almonds (Raw)', 'Fruits', 'Global', FALSE, 'Database reference (USDA)', 579, 21.15, 21.55, 49.93, 3.8, 4.35, 12.5, 1, 733, 269, 3.71, 0.0, 'tree nuts,almonds', 'vegan,vegetarian,gluten-free,dairy-free'),
('Rolled Oats', 'Grains', 'Global', FALSE, 'Database reference (USDA)', 379, 13.15, 67.7, 6.52, 1.11, 0.99, 10.1, 6, 362, 52, 4.25, 0.0, 'oats', 'vegan,vegetarian,dairy-free'),
('Roasted Chana (Bengal Gram)', 'Indian Foods', 'Tamil Nadu,India', FALSE, 'Database reference (IFCT)', 369, 18.6, 58.2, 5.3, 0.6, 3.1, 16.8, 24, 718, 56, 4.6, 0.0, '', 'vegan,vegetarian,gluten-free,dairy-free,high-protein');
