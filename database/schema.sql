-- =======================================================
-- Waste Recycling Platform - Database Schema (MySQL 8.0+)
-- Enterprise Database Architecture with Automatic Triggers
-- CHARSET: utf8mb4 | ENGINE: InnoDB
-- =======================================================

CREATE DATABASE IF NOT EXISTS recircle;
USE recircle;

SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS admin_action_logs;
DROP TABLE IF EXISTS factory_reviews;
DROP TABLE IF EXISTS chat_messages;
DROP TABLE IF EXISTS notifications;
DROP TABLE IF EXISTS reward_transactions;
DROP TABLE IF EXISTS processing_status;
DROP TABLE IF EXISTS drivers;
DROP TABLE IF EXISTS pickup_requests;
DROP TABLE IF EXISTS waste_listings;
DROP TABLE IF EXISTS waste_categories;
DROP TABLE IF EXISTS factory_waste_categories;
DROP TABLE IF EXISTS factories;
DROP TABLE IF EXISTS otp_tokens;
DROP TABLE IF EXISTS users;
SET FOREIGN_KEY_CHECKS = 1;

-- ==========================================
-- 2.1 users
-- ==========================================
CREATE TABLE users (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(20) DEFAULT NULL,
    address VARCHAR(512) DEFAULT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('user', 'factory', 'admin') DEFAULT 'user' NOT NULL,
    avatar_url VARCHAR(512) DEFAULT NULL,
    is_verified TINYINT(1) DEFAULT 0 NOT NULL,
    is_active TINYINT(1) DEFAULT 1 NOT NULL,
    fcm_token VARCHAR(512) DEFAULT NULL,
    latitude DECIMAL(10,7) DEFAULT NULL,
    longitude DECIMAL(10,7) DEFAULT NULL,
    reward_points INT UNSIGNED DEFAULT 0 NOT NULL,
    wallet_balance DECIMAL(10,2) DEFAULT 0.00 NOT NULL,
    
    -- Enterprise Concurrency & Soft Delete Auditing
    version INT UNSIGNED DEFAULT 1 NOT NULL, -- Optimistic Locking
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP NOT NULL,
    deleted_at DATETIME DEFAULT NULL, -- Soft Delete Timestamp
    
    -- Virtual stored columns to enforce uniqueness ONLY on active users (allow duplicates on soft-deleted)
    active_email VARCHAR(255) GENERATED ALWAYS AS (IF(deleted_at IS NULL, email, NULL)) STORED,
    active_phone VARCHAR(20) GENERATED ALWAYS AS (IF(deleted_at IS NULL, phone, NULL)) STORED,
    
    CONSTRAINT uq_users_active_email UNIQUE (active_email),
    CONSTRAINT uq_users_active_phone UNIQUE (active_phone)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==========================================
-- 2.2 otp_tokens
-- ==========================================
CREATE TABLE otp_tokens (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT UNSIGNED NOT NULL,
    email VARCHAR(255) NOT NULL,
    otp_code VARCHAR(255) NOT NULL, -- Hashed OTP code (bcrypt/argon2)
    purpose ENUM('register', 'reset_password', 'email_verify') NOT NULL,
    expires_at DATETIME NOT NULL,
    is_used TINYINT(1) DEFAULT 0 NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP NOT NULL,
    
    CONSTRAINT fk_otp_tokens_user_id FOREIGN KEY (user_id) 
        REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==========================================
-- 2.3 factories
-- ==========================================
CREATE TABLE factories (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT UNSIGNED NOT NULL, -- Factory owner account link
    name VARCHAR(200) NOT NULL,
    description TEXT DEFAULT NULL,
    logo_url VARCHAR(512) DEFAULT NULL,
    address TEXT NOT NULL,
    latitude DECIMAL(10,7) NOT NULL,
    longitude DECIMAL(10,7) NOT NULL,
    city VARCHAR(100) NOT NULL,
    state VARCHAR(100) NOT NULL,
    pincode VARCHAR(10) NOT NULL,
    contact_email VARCHAR(255) NOT NULL,
    contact_phone VARCHAR(15) NOT NULL,
    operating_hours JSON NOT NULL, -- e.g. {"mon": "09:00-18:00"}
    rating DECIMAL(3,2) DEFAULT 0.00 NOT NULL, -- Auto-calculated by reviews triggers
    total_reviews INT UNSIGNED DEFAULT 0 NOT NULL, -- Auto-calculated by reviews triggers
    is_verified TINYINT(1) DEFAULT 0 NOT NULL,
    is_active TINYINT(1) DEFAULT 1 NOT NULL,
    
    -- Enterprise Concurrency & Soft Delete Auditing
    version INT UNSIGNED DEFAULT 1 NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP NOT NULL,
    deleted_at DATETIME DEFAULT NULL,
    
    CONSTRAINT fk_factories_user_id FOREIGN KEY (user_id) 
        REFERENCES users (id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==========================================
-- 2.3.1 drivers
-- ==========================================
CREATE TABLE drivers (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    factory_id BIGINT UNSIGNED NOT NULL,
    name VARCHAR(120) NOT NULL,
    phone VARCHAR(15) NOT NULL,
    vehicle_number VARCHAR(20) NOT NULL,
    vehicle_type VARCHAR(50) DEFAULT NULL, -- e.g. "1.5T Truck", "3T Truck", "Van"
    is_available TINYINT(1) DEFAULT 1 NOT NULL,
    is_active TINYINT(1) DEFAULT 1 NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP NOT NULL,
    
    CONSTRAINT fk_drivers_factory_id FOREIGN KEY (factory_id) 
        REFERENCES factories (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==========================================
-- 2.4 waste_categories
-- ==========================================
CREATE TABLE waste_categories (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(80) NOT NULL,
    slug VARCHAR(80) NOT NULL,
    icon_url VARCHAR(512) NOT NULL,
    description TEXT DEFAULT NULL,
    reward_rate DECIMAL(6,2) DEFAULT 0.00 NOT NULL, -- Points per kg
    display_order INT UNSIGNED DEFAULT 0 NOT NULL,
    is_visible TINYINT(1) DEFAULT 1 NOT NULL,
    is_active TINYINT(1) DEFAULT 1 NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP NOT NULL,
    
    CONSTRAINT uq_waste_categories_slug UNIQUE (slug)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==========================================
-- 2.4.1 factory_waste_categories (Junction Table for Normalization)
-- ==========================================
CREATE TABLE factory_waste_categories (
    factory_id BIGINT UNSIGNED NOT NULL,
    category_id INT UNSIGNED NOT NULL,
    
    PRIMARY KEY (factory_id, category_id),
    CONSTRAINT fk_fwc_factory_id FOREIGN KEY (factory_id) 
        REFERENCES factories (id) ON DELETE CASCADE,
    CONSTRAINT fk_fwc_category_id FOREIGN KEY (category_id) 
        REFERENCES waste_categories (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==========================================
-- 2.5 waste_listings
-- ==========================================
CREATE TABLE waste_listings (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT UNSIGNED NOT NULL,
    category_id INT UNSIGNED NOT NULL,
    title VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    quantity_kg DECIMAL(8,2) NOT NULL,
    quantity_unit ENUM('kg', 'pieces', 'litres') DEFAULT 'kg' NOT NULL,
    status ENUM('draft', 'active', 'requested', 'scheduled', 'completed', 'cancelled') DEFAULT 'draft' NOT NULL,
    pickup_address TEXT NOT NULL,
    pickup_latitude DECIMAL(10,7) NOT NULL,
    pickup_longitude DECIMAL(10,7) NOT NULL,
    pickup_city VARCHAR(100) NOT NULL,
    preferred_pickup_date DATE DEFAULT NULL,
    preferred_time_slot VARCHAR(50) DEFAULT NULL,
    images JSON NOT NULL, -- JSON array of Cloudinary URLs (max 5)
    reward_points_earned INT UNSIGNED DEFAULT 0 NOT NULL, -- Populated upon completion
    notes TEXT DEFAULT NULL,
    
    -- Enterprise Concurrency & Soft Delete Auditing
    version INT UNSIGNED DEFAULT 1 NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP NOT NULL,
    deleted_at DATETIME DEFAULT NULL,
    
    CONSTRAINT fk_waste_listings_user_id FOREIGN KEY (user_id) 
        REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT fk_waste_listings_category_id FOREIGN KEY (category_id) 
        REFERENCES waste_categories (id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==========================================
-- 2.6 pickup_requests
-- ==========================================
CREATE TABLE pickup_requests (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    waste_listing_id BIGINT UNSIGNED NOT NULL,
    factory_id BIGINT UNSIGNED NOT NULL,
    user_id BIGINT UNSIGNED NOT NULL, -- Owner/Driver associated user
    status ENUM('pending', 'requested', 'accepted', 'rejected', 'scheduled', 'driver_assigned', 'in_transit', 'arrived', 'collected', 'processing', 'recycled', 'completed', 'cancelled') DEFAULT 'pending' NOT NULL,
    message TEXT DEFAULT NULL,
    offered_price DECIMAL(10,2) DEFAULT NULL,
    scheduled_date DATE DEFAULT NULL,
    scheduled_time_slot VARCHAR(50) DEFAULT NULL,
    rejection_reason TEXT DEFAULT NULL,
    driver_name VARCHAR(120) DEFAULT NULL,
    driver_phone VARCHAR(15) DEFAULT NULL,
    vehicle_number VARCHAR(20) DEFAULT NULL,
    truck_lat DECIMAL(10,7) DEFAULT NULL,
    truck_lng DECIMAL(10,7) DEFAULT NULL,
    actual_weight_kg DECIMAL(8,2) DEFAULT NULL,
    completed_at DATETIME DEFAULT NULL,
    
    -- Enterprise Concurrency & Soft Delete Auditing
    version INT UNSIGNED DEFAULT 1 NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP NOT NULL,
    deleted_at DATETIME DEFAULT NULL,
    
    CONSTRAINT fk_pickup_requests_listing_id FOREIGN KEY (waste_listing_id) 
        REFERENCES waste_listings (id) ON DELETE CASCADE,
    CONSTRAINT fk_pickup_requests_factory_id FOREIGN KEY (factory_id) 
        REFERENCES factories (id) ON DELETE RESTRICT,
    CONSTRAINT fk_pickup_requests_user_id FOREIGN KEY (user_id) 
        REFERENCES users (id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==========================================
-- 2.7 processing_status
-- ==========================================
CREATE TABLE processing_status (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    pickup_request_id BIGINT UNSIGNED NOT NULL,
    stage ENUM('received', 'sorting', 'processing', 'recycled') NOT NULL,
    note TEXT DEFAULT NULL,
    updated_by BIGINT UNSIGNED NOT NULL, -- Factory worker account
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP NOT NULL,
    
    CONSTRAINT fk_processing_status_request_id FOREIGN KEY (pickup_request_id) 
        REFERENCES pickup_requests (id) ON DELETE CASCADE,
    CONSTRAINT fk_processing_status_updated_by FOREIGN KEY (updated_by) 
        REFERENCES users (id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==========================================
-- 2.8 reward_transactions
-- ==========================================
CREATE TABLE reward_transactions (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT UNSIGNED NOT NULL,
    pickup_request_id BIGINT UNSIGNED DEFAULT NULL,
    type ENUM('credit', 'debit', 'redemption', 'bonus') NOT NULL,
    points INT NOT NULL, -- Can be positive or negative
    balance_after INT UNSIGNED NOT NULL, -- Computed snapshot of points
    amount DECIMAL(10,2) DEFAULT NULL, -- Monetary value if redemption/cash payout
    description VARCHAR(255) NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP NOT NULL,
    
    CONSTRAINT fk_reward_transactions_user_id FOREIGN KEY (user_id) 
        REFERENCES users (id) ON DELETE RESTRICT,
    CONSTRAINT fk_reward_transactions_request_id FOREIGN KEY (pickup_request_id) 
        REFERENCES pickup_requests (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==========================================
-- 2.9 notifications
-- ==========================================
CREATE TABLE notifications (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT UNSIGNED NOT NULL,
    title VARCHAR(200) NOT NULL,
    body TEXT NOT NULL,
    type ENUM('request', 'status', 'reward', 'system', 'chat') NOT NULL,
    reference_id BIGINT UNSIGNED DEFAULT NULL,
    reference_type VARCHAR(50) DEFAULT NULL,
    is_read TINYINT(1) DEFAULT 0 NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP NOT NULL,
    
    CONSTRAINT fk_notifications_user_id FOREIGN KEY (user_id) 
        REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==========================================
-- 2.10 chat_messages
-- ==========================================
CREATE TABLE chat_messages (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    pickup_request_id BIGINT UNSIGNED NOT NULL,
    sender_id BIGINT UNSIGNED NOT NULL,
    receiver_id BIGINT UNSIGNED NOT NULL,
    message TEXT NOT NULL,
    is_read TINYINT(1) DEFAULT 0 NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP NOT NULL,
    
    CONSTRAINT fk_chat_messages_request_id FOREIGN KEY (pickup_request_id) 
        REFERENCES pickup_requests (id) ON DELETE CASCADE,
    CONSTRAINT fk_chat_messages_sender_id FOREIGN KEY (sender_id) 
        REFERENCES users (id) ON DELETE RESTRICT,
    CONSTRAINT fk_chat_messages_receiver_id FOREIGN KEY (receiver_id) 
        REFERENCES users (id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==========================================
-- 2.11 factory_reviews
-- ==========================================
CREATE TABLE factory_reviews (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    factory_id BIGINT UNSIGNED NOT NULL,
    user_id BIGINT UNSIGNED NOT NULL,
    pickup_request_id BIGINT UNSIGNED NOT NULL,
    rating TINYINT UNSIGNED NOT NULL, -- 1 to 5
    comment TEXT DEFAULT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP NOT NULL,
    
    CONSTRAINT fk_factory_reviews_factory_id FOREIGN KEY (factory_id) 
        REFERENCES factories (id) ON DELETE CASCADE,
    CONSTRAINT fk_factory_reviews_user_id FOREIGN KEY (user_id) 
        REFERENCES users (id) ON DELETE RESTRICT,
    CONSTRAINT fk_factory_reviews_request_id FOREIGN KEY (pickup_request_id) 
        REFERENCES pickup_requests (id) ON DELETE CASCADE,
    CONSTRAINT chk_factory_reviews_rating CHECK (rating BETWEEN 1 AND 5)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==========================================
-- 2.12 admin_action_logs
-- ==========================================
CREATE TABLE admin_action_logs (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    admin_id BIGINT UNSIGNED NOT NULL,
    action VARCHAR(100) NOT NULL,
    target_type VARCHAR(50) NOT NULL, -- 'user', 'factory', 'listing'
    target_id BIGINT UNSIGNED NOT NULL,
    note TEXT DEFAULT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP NOT NULL,
    
    CONSTRAINT fk_admin_logs_admin_id FOREIGN KEY (admin_id) 
        REFERENCES users (id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- =======================================================
-- PERFORMANCE & OPERATIONAL INDEXES (B-Tree & Composite)
-- =======================================================

-- Spatial / Search Optimization Indices for location calculations
CREATE INDEX idx_users_location ON users (latitude, longitude);
CREATE INDEX idx_factories_location ON factories (latitude, longitude);
CREATE INDEX idx_drivers_factory ON drivers (factory_id);
CREATE INDEX idx_waste_listings_location ON waste_listings (pickup_latitude, pickup_longitude);

-- Filtering & Sorting Indices
CREATE INDEX idx_otp_tokens_email_expires ON otp_tokens (email, expires_at);
CREATE INDEX idx_waste_listings_user_status ON waste_listings (user_id, status);
CREATE INDEX idx_waste_listings_city ON waste_listings (pickup_city);
CREATE INDEX idx_pickup_requests_factory_status ON pickup_requests (factory_id, status);
CREATE INDEX idx_pickup_requests_listing ON pickup_requests (waste_listing_id);
CREATE INDEX idx_reward_transactions_user_created ON reward_transactions (user_id, created_at);
CREATE INDEX idx_notifications_user_unread ON notifications (user_id, is_read);
CREATE INDEX idx_chat_messages_request_created ON chat_messages (pickup_request_id, created_at);
CREATE INDEX idx_factory_reviews_factory ON factory_reviews (factory_id);

-- Normalized junction indexes
CREATE INDEX idx_fwc_category_factory ON factory_waste_categories (category_id, factory_id);


-- =======================================================
-- ENTERPRISE DATA AUTOMATION TRIGGERS
-- =======================================================

DELIMITER $$

-- -------------------------------------------------------
-- Trigger: trg_factory_reviews_insert
-- Role: Incremental update of factory rating and reviews count on insert
-- -------------------------------------------------------
CREATE TRIGGER trg_factory_reviews_insert
AFTER INSERT ON factory_reviews
FOR EACH ROW
BEGIN
    UPDATE factories
    SET rating = ((rating * total_reviews) + NEW.rating) / (total_reviews + 1),
        total_reviews = total_reviews + 1
    WHERE id = NEW.factory_id;
END$$

-- -------------------------------------------------------
-- Trigger: trg_factory_reviews_update
-- Role: Incremental update of factory rating on update (review count remains same)
-- -------------------------------------------------------
CREATE TRIGGER trg_factory_reviews_update
AFTER UPDATE ON factory_reviews
FOR EACH ROW
BEGIN
    IF OLD.rating <> NEW.rating THEN
        UPDATE factories
        SET rating = ((rating * total_reviews) - OLD.rating + NEW.rating) / total_reviews
        WHERE id = NEW.factory_id;
    END IF;
END$$

-- -------------------------------------------------------
-- Trigger: trg_factory_reviews_delete
-- Role: Incremental update of factory rating and reviews count on delete
-- -------------------------------------------------------
CREATE TRIGGER trg_factory_reviews_delete
AFTER DELETE ON factory_reviews
FOR EACH ROW
BEGIN
    UPDATE factories
    SET rating = CASE 
                    WHEN total_reviews > 1 THEN ((rating * total_reviews) - OLD.rating) / (total_reviews - 1)
                    ELSE 0.00
                 END,
        total_reviews = CASE 
                           WHEN total_reviews > 0 THEN total_reviews - 1
                           ELSE 0
                        END
    WHERE id = OLD.factory_id;
END$$

-- -------------------------------------------------------
-- Trigger: trg_reward_transactions_before_insert
-- Role: Calculate the points running ledger balance_after before adding record
-- -------------------------------------------------------
CREATE TRIGGER trg_reward_transactions_before_insert
BEFORE INSERT ON reward_transactions
FOR EACH ROW
BEGIN
    DECLARE current_pts INT DEFAULT 0;
    
    SELECT reward_points INTO current_pts 
    FROM users 
    WHERE id = NEW.user_id;
    
    SET NEW.balance_after = current_pts + NEW.points;
END$$

-- -------------------------------------------------------
-- Trigger: trg_reward_transactions_after_insert
-- Role: Synchronize points and wallet balance to users table atomically
-- -------------------------------------------------------
CREATE TRIGGER trg_reward_transactions_after_insert
AFTER INSERT ON reward_transactions
FOR EACH ROW
BEGIN
    UPDATE users
    SET reward_points = reward_points + NEW.points,
        wallet_balance = wallet_balance + COALESCE(NEW.amount, 0.00)
    WHERE id = NEW.user_id;
END$$

-- -------------------------------------------------------
-- Trigger: trg_pickup_requests_after_update
-- Role: Cascade listing status changes and award points on pickup completion
-- -------------------------------------------------------
CREATE TRIGGER trg_pickup_requests_after_update
AFTER UPDATE ON pickup_requests
FOR EACH ROW
BEGIN
    DECLARE customer_id BIGINT UNSIGNED;
    DECLARE category_rate DECIMAL(6,2);
    DECLARE calculated_pts INT DEFAULT 0;
    
    -- 1. Handle transitions to 'scheduled'
    IF NEW.status = 'scheduled' AND OLD.status != 'scheduled' THEN
        UPDATE waste_listings 
        SET status = 'scheduled'
        WHERE id = NEW.waste_listing_id;
    END IF;

    -- 2. Handle transitions to 'cancelled' (Return listing to 'active' queue)
    IF NEW.status = 'cancelled' AND OLD.status != 'cancelled' THEN
        UPDATE waste_listings 
        SET status = 'active'
        WHERE id = NEW.waste_listing_id;
    END IF;

    -- 3. Handle completion workflow
    IF NEW.status = 'completed' AND OLD.status != 'completed' THEN
        -- Fetch customer user_id and reward rate of category
        SELECT wl.user_id, wc.reward_rate 
        INTO customer_id, category_rate
        FROM waste_listings wl
        JOIN waste_categories wc ON wl.category_id = wc.id
        WHERE wl.id = NEW.waste_listing_id;
        
        -- Compute points based on actual pickup weight
        SET calculated_pts = CAST(ROUND(COALESCE(NEW.actual_weight_kg, 0.00) * COALESCE(category_rate, 0.00)) AS SIGNED);
        
        -- Update the waste listing properties
        UPDATE waste_listings 
        SET status = 'completed',
            reward_points_earned = calculated_pts
        WHERE id = NEW.waste_listing_id;
        
        -- Insert reward transaction ledger (This invokes trg_reward_transactions to sync points to user)
        INSERT INTO reward_transactions (user_id, pickup_request_id, type, points, amount, description)
        VALUES (
            customer_id,
            NEW.id,
            'credit',
            calculated_pts,
            NULL,
            CONCAT('Earned points for recycling waste listing #', NEW.waste_listing_id)
        );
    END IF;
END$$

DELIMITER ;
