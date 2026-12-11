CREATE TABLE users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(190) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE account_settings (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE,
    theme VARCHAR(20) NOT NULL DEFAULT 'system',
    hydration_reminders_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    reminder_interval_minutes INT NOT NULL DEFAULT 120,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_settings_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE health_profiles (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    full_name VARCHAR(120) NOT NULL,
    relation VARCHAR(60) NOT NULL DEFAULT 'Self',
    age INT,
    gender VARCHAR(30) DEFAULT 'PREFER_NOT_TO_SAY',
    height_cm DOUBLE,
    weight_kg DOUBLE,
    activity_level VARCHAR(30) DEFAULT 'MODERATE',
    bmi DOUBLE,
    bmr DOUBLE,
    daily_calorie_target INT,
    protein_target_g DOUBLE,
    carbs_target_g DOUBLE,
    fat_target_g DOUBLE,
    fibre_target_g DOUBLE,
    daily_water_target_ml INT NOT NULL DEFAULT 2500,
    health_goal VARCHAR(120) DEFAULT 'General wellness',
    conditions_json TEXT,
    custom_conditions_json TEXT,
    allergies_json TEXT,
    dietary_preferences_json TEXT,
    dislikes_json TEXT,
    onboarding_completed BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_profile_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_profile_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE food_items (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(180) NOT NULL,
    category VARCHAR(80) NOT NULL,
    region_tag VARCHAR(80),
    is_packaged BOOLEAN NOT NULL DEFAULT FALSE,
    barcode VARCHAR(64),
    brand VARCHAR(120),
    image_url VARCHAR(512),
    data_source VARCHAR(80) NOT NULL DEFAULT 'Database reference',
    calories_per_100g DOUBLE,
    protein_per_100g DOUBLE,
    carbs_per_100g DOUBLE,
    fat_per_100g DOUBLE,
    saturated_fat_per_100g DOUBLE,
    sugar_per_100g DOUBLE,
    fibre_per_100g DOUBLE,
    sodium_mg_per_100g DOUBLE,
    potassium_mg_per_100g DOUBLE,
    calcium_mg_per_100g DOUBLE,
    iron_mg_per_100g DOUBLE,
    vitamin_c_mg_per_100g DOUBLE,
    allergen_tags VARCHAR(255),
    dietary_tags VARCHAR(255),
    ingredients_text TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_food_name (name),
    INDEX idx_food_category (category),
    INDEX idx_food_barcode (barcode)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE scan_records (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    profile_id BIGINT NOT NULL,
    food_name VARCHAR(180) NOT NULL,
    category VARCHAR(80),
    image_url VARCHAR(512),
    serving_grams DOUBLE NOT NULL DEFAULT 100,
    serving_description VARCHAR(120),
    data_source VARCHAR(80) NOT NULL,
    suitability_status VARCHAR(30) NOT NULL,
    suitability_reason TEXT,
    allergy_response VARCHAR(20),
    is_packaged BOOLEAN NOT NULL DEFAULT FALSE,
    barcode VARCHAR(64),
    brand VARCHAR(120),
    calories_kcal DOUBLE,
    protein_g DOUBLE,
    carbs_g DOUBLE,
    fat_g DOUBLE,
    saturated_fat_g DOUBLE,
    sugar_g DOUBLE,
    fibre_g DOUBLE,
    sodium_mg DOUBLE,
    potassium_mg DOUBLE,
    calcium_mg DOUBLE,
    iron_mg DOUBLE,
    vitamin_c_mg DOUBLE,
    is_favourite BOOLEAN NOT NULL DEFAULT FALSE,
    scanned_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_scan_profile FOREIGN KEY (profile_id) REFERENCES health_profiles(id) ON DELETE CASCADE,
    INDEX idx_scan_profile_date (profile_id, scanned_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE hydration_entries (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    profile_id BIGINT NOT NULL,
    amount_ml INT NOT NULL,
    local_date DATE NOT NULL,
    logged_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_hydration_profile FOREIGN KEY (profile_id) REFERENCES health_profiles(id) ON DELETE CASCADE,
    INDEX idx_hydration_profile_date (profile_id, local_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE saved_alternatives (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    profile_id BIGINT NOT NULL,
    original_food_name VARCHAR(180) NOT NULL,
    alternative_food_name VARCHAR(180) NOT NULL,
    equivalent_serving_grams DOUBLE,
    reason TEXT,
    data_source VARCHAR(80),
    image_url VARCHAR(512),
    saved_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_saved_alt_profile FOREIGN KEY (profile_id) REFERENCES health_profiles(id) ON DELETE CASCADE,
    INDEX idx_saved_alt_profile (profile_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE password_reset_tokens (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    token VARCHAR(120) NOT NULL UNIQUE,
    expires_at TIMESTAMP NOT NULL,
    used BOOLEAN NOT NULL DEFAULT FALSE,
    CONSTRAINT fk_reset_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
