-- V4: give every seeded food an explicit photograph, and correct the one
-- row that failed the Atwater check.
--
-- Why: the seed rows never set image_url, so the frontend guessed a photo from
-- the food name. That is why "Curd" could show paneer and packaged items fell
-- back to a generic placeholder. Each food below now points at the photograph
-- that actually matches it.
--
-- Audit note: calories were checked against 4P + 4C + 9F for all 24 rows.
-- 23 rows agree within 12% (fruit rows read ~11% low because USDA energy
-- includes fibre). Spinach was the only real outlier and is corrected here.
--
-- Curd (Plain Yogurt) is deliberately left without an image: the file
-- /images/foods/curd.jpg is a photograph of paneer cubes, not curd. Replace
-- the file, then set image_url for that row.

UPDATE food_items SET image_url = '/images/foods/banana.jpg'        WHERE name = 'Banana';
UPDATE food_items SET image_url = '/images/foods/apple.jpg'         WHERE name = 'Apple';
UPDATE food_items SET image_url = '/images/foods/guava.jpg'         WHERE name = 'Guava';
UPDATE food_items SET image_url = '/images/foods/papaya.jpg'        WHERE name = 'Papaya';
UPDATE food_items SET image_url = '/images/foods/pomegranate.jpg'   WHERE name = 'Pomegranate';
UPDATE food_items SET image_url = '/images/foods/idli.jpg'          WHERE name = 'Idli (Steamed)';
UPDATE food_items SET image_url = '/images/foods/masala-dosa.jpg'   WHERE name = 'Masala Dosa';
UPDATE food_items SET image_url = '/images/foods/pongal.jpg'        WHERE name = 'Ven Pongal';
UPDATE food_items SET image_url = '/images/foods/ragi.jpg'          WHERE name = 'Ragi Porridge (Koozh)';
UPDATE food_items SET image_url = '/images/foods/rice.jpg'          WHERE name = 'Steamed White Rice';
UPDATE food_items SET image_url = '/images/foods/sambar.jpg'        WHERE name = 'Sambar (Lentil Vegetable)';
UPDATE food_items SET image_url = '/images/foods/moong-dal.jpg'     WHERE name = 'Moong Dal (Cooked)';
UPDATE food_items SET image_url = '/images/foods/spinach.jpg'       WHERE name = 'Spinach (Palak, Cooked)';
UPDATE food_items SET image_url = '/images/foods/eggs.jpg'          WHERE name = 'Boiled Egg';
UPDATE food_items SET image_url = '/images/foods/almonds.jpg'       WHERE name = 'Almonds (Raw)';
UPDATE food_items SET image_url = '/images/foods/oats.jpg'          WHERE name = 'Rolled Oats';
UPDATE food_items SET image_url = '/images/foods/chana.jpg'         WHERE name = 'Roasted Chana (Bengal Gram)';

UPDATE food_items SET image_url = '/images/foods/water.jpg'         WHERE name IN ('Plain Drinking Water', 'Mineral Water', 'Sparkling Water (Unsweetened)', 'Coconut Water');
UPDATE food_items SET image_url = '/images/foods/biryani.jpg'       WHERE name IN ('Vegetable Biryani', 'Chicken Biryani');

-- Spinach: 23 kcal did not match 3.0 g protein + 3.8 g carbs + 0.3 g fat.
UPDATE food_items SET calories_per_100g = 29 WHERE name = 'Spinach (Palak, Cooked)';

-- Make sure curd never inherits a neighbouring photo through the resolver.
UPDATE food_items SET image_url = NULL WHERE name = 'Curd (Plain Yogurt)';
