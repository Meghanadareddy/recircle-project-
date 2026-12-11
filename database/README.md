# ReCircle Database Architecture & Schema Specification

[![MySQL](https://img.shields.io/badge/MySQL-8.4-4479A1.svg)](https://www.mysql.com/)
[![SQLAlchemy](https://img.shields.io/badge/SQLAlchemy-2.0%2B-red.svg)](https://www.sqlalchemy.org/)
[![Engine](https://img.shields.io/badge/Engine-InnoDB-orange.svg)](https://dev.mysql.com/doc/refman/8.0/en/innodb-storage-engine.html)
[![Charset](https://img.shields.io/badge/Charset-utf8mb4-brightgreen.svg)](https://dev.mysql.com/doc/refman/8.0/en/charset-unicode-sets.html)

This directory contains the authoritative MySQL 8.4 relational database architecture, table definitions, automated triggers, indexes, and schema management scripts for the **ReCircle** platform.

---

## 📋 Table of Contents

1. [Database Architecture & Design Principles](#1-database-architecture--design-principles)
2. [Entity-Relationship Diagram (ERD)](#2-entity-relationship-diagram-erd)
3. [Table Dictionary & Field Definitions](#3-table-dictionary--field-definitions)
4. [Enterprise Triggers & Data Automation](#4-enterprise-triggers--data-automation)
5. [Database Indexes & Performance Tuning](#5-database-indexes--performance-tuning)
6. [Database Management & Operational Scripts](#6-database-management--operational-scripts)
7. [Migration & Backup Procedures](#7-migration--backup-procedures)

---

## 1. Database Architecture & Design Principles

The ReCircle database is engineered for **high throughput**, **concurrency control**, and **zero-loss data integrity**:

- **Engine & Charset**: Built exclusively on MySQL 8.4 using the `InnoDB` ACID-compliant transactional storage engine with full `utf8mb4` multibyte character support (`utf8mb4_unicode_ci`).
- **Optimistic Locking**: Key operational tables (`users`, `factories`, `waste_listings`, `pickup_requests`) incorporate a `version INT UNSIGNED DEFAULT 1` column mapped to SQLAlchemy's `version_id_col` for concurrent write collision prevention.
- **Soft Deletion & Active Constraints**: Tables implement `deleted_at DATETIME DEFAULT NULL` for non-destructive data lifecycle auditing. Unique constraints (e.g., active email/phone) use virtual stored generated columns (`active_email`, `active_phone`) that enforce uniqueness strictly across non-deleted records.
- **Automated Data Integrity**: InnoDB foreign key constraints (`ON DELETE CASCADE`, `RESTRICT`, `SET NULL`) maintain strict relational enforcement across users, listings, pickup logistics, and payment ledgers.

---

## 2. Entity-Relationship Diagram (ERD)

```mermaid
erDiagram
    users ||--o{ waste_listings : "posts"
    users ||--o{ factories : "owns"
    users ||--o{ reward_transactions : "earns"
    users ||--o{ notifications : "receives"
    users ||--o{ factory_reviews : "writes"
    users ||--o{ otp_tokens : "receives"
    users ||--o{ admin_action_logs : "executes"

    factories ||--o{ drivers : "manages"
    factories ||--o{ pickup_requests : "fulfills"
    factories ||--o{ factory_reviews : "receives"
    factories ||--o{ factory_waste_categories : "accepts"

    waste_categories ||--o{ waste_listings : "categorizes"
    waste_categories ||--o{ factory_waste_categories : "links"

    waste_listings ||--o{ pickup_requests : "generates"

    pickup_requests ||--o{ processing_status : "tracks"
    pickup_requests ||--o{ chat_messages : "contains"
    pickup_requests ||--o{ reward_transactions : "triggers"
    pickup_requests ||--o{ factory_reviews : "reviews"
```

---

## 3. Table Dictionary & Field Definitions

The database topology consists of **14 relational tables**:

### 3.1 `users`
Core user identity ledger powering `recycler`, `factory`, and `admin` roles.
- `id` (BIGINT UNSIGNED, PK, AUTO_INCREMENT): Primary key.
- `name` (VARCHAR(120), NOT NULL): User display name.
- `email` (VARCHAR(255), NOT NULL): User email address.
- `phone` (VARCHAR(20), DEFAULT NULL): Contact mobile number.
- `address` (VARCHAR(512), DEFAULT NULL): Default primary address.
- `password_hash` (VARCHAR(255), NOT NULL): Argon2 memory-hard password hash.
- `role` (ENUM('user', 'factory', 'admin'), NOT NULL): Security role.
- `avatar_url` (VARCHAR(512), DEFAULT NULL): Profile avatar CDN URL.
- `is_verified` (TINYINT(1), DEFAULT 0): Account verification status flag.
- `is_active` (TINYINT(1), DEFAULT 1): Active status flag.
- `fcm_token` (VARCHAR(512), DEFAULT NULL): Firebase Cloud Messaging push token.
- `latitude` / `longitude` (DECIMAL(10,7), DEFAULT NULL): User primary GPS location.
- `reward_points` (INT UNSIGNED, DEFAULT 0): Total accumulated reward points.
- `wallet_balance` (DECIMAL(10,2), DEFAULT 0.00): Current redeemable cash balance (INR).
- `version` (INT UNSIGNED, DEFAULT 1): Optimistic locking concurrency check.
- `created_at` / `updated_at` / `deleted_at` (DATETIME): Timestamp audit fields.

### 3.2 `otp_tokens`
Stores hashed OTP codes for registration, password resets, and email verification.
- `id` (BIGINT UNSIGNED, PK, AUTO_INCREMENT)
- `user_id` (BIGINT UNSIGNED, FK -> `users.id` ON DELETE CASCADE)
- `email` (VARCHAR(255), NOT NULL)
- `otp_code` (VARCHAR(255), NOT NULL): Hashed verification code.
- `purpose` (ENUM('register', 'reset_password', 'email_verify'))
- `expires_at` (DATETIME, NOT NULL): Expiration timestamp (10-minute window).
- `is_used` (TINYINT(1), DEFAULT 0): Single-use enforcement flag.

### 3.3 `factories`
Verified industrial recycling centers owned by `factory` user accounts.
- `id` (BIGINT UNSIGNED, PK, AUTO_INCREMENT)
- `user_id` (BIGINT UNSIGNED, FK -> `users.id` ON DELETE RESTRICT)
- `name` (VARCHAR(200), NOT NULL): Recycling plant commercial name.
- `description` (TEXT, DEFAULT NULL): Processing capability details.
- `logo_url` (VARCHAR(512), DEFAULT NULL): Factory logo CDN link.
- `address` (TEXT, NOT NULL): Full physical address.
- `latitude` / `longitude` (DECIMAL(10,7), NOT NULL): Factory GPS coordinates.
- `city` / `state` / `pincode`: Location details.
- `contact_email` / `contact_phone`: Direct operational contacts.
- `operating_hours` (JSON, NOT NULL): Operational schedule JSON object.
- `rating` (DECIMAL(3,2), DEFAULT 0.00): Auto-calculated average rating (1.00 - 5.00).
- `total_reviews` (INT UNSIGNED, DEFAULT 0): Total review count.
- `is_verified` / `is_active` (TINYINT(1)): Compliance verification flags.

### 3.4 `drivers`
Factory collection fleet drivers and assigned vehicles.
- `id` (BIGINT UNSIGNED, PK, AUTO_INCREMENT)
- `factory_id` (BIGINT UNSIGNED, FK -> `factories.id` ON DELETE CASCADE)
- `name` (VARCHAR(120), NOT NULL): Driver full name.
- `phone` (VARCHAR(15), NOT NULL): Driver direct phone number.
- `vehicle_number` (VARCHAR(20), NOT NULL): Vehicle registration plate.
- `vehicle_type` (VARCHAR(50), DEFAULT NULL): Fleet vehicle classification (e.g. `1.5T Truck`, `3T Truck`, `Van`).
- `is_available` / `is_active` (TINYINT(1), DEFAULT 1): Driver dispatch availability.

### 3.5 `waste_categories`
Standardized waste classifications and reward rates.
- `id` (INT UNSIGNED, PK, AUTO_INCREMENT)
- `name` (VARCHAR(80), NOT NULL): Category display name (e.g., `Rigid & Soft Plastics`).
- `slug` (VARCHAR(80), UNIQUE): Machine-readable identifier (e.g., `plastics`).
- `icon_url` (VARCHAR(512), NOT NULL): Category icon URL.
- `reward_rate` (DECIMAL(6,2), DEFAULT 0.00): Reward points awarded per KG.
- `display_order` / `is_visible` / `is_active`: UI ordering and visibility flags.

### 3.6 `factory_waste_categories`
Junction table linking recycling factories to accepted waste categories.
- `factory_id` (BIGINT UNSIGNED, FK -> `factories.id` ON DELETE CASCADE)
- `category_id` (INT UNSIGNED, FK -> `waste_categories.id` ON DELETE CASCADE)
- Composite Primary Key: `(factory_id, category_id)`

### 3.7 `waste_listings`
Recycler waste post submissions for pickup.
- `id` (BIGINT UNSIGNED, PK, AUTO_INCREMENT)
- `user_id` (BIGINT UNSIGNED, FK -> `users.id` ON DELETE CASCADE)
- `category_id` (INT UNSIGNED, FK -> `waste_categories.id` ON DELETE RESTRICT)
- `title` / `description` (TEXT): Waste post details.
- `quantity_kg` (DECIMAL(8,2), NOT NULL): Estimated weight.
- `quantity_unit` (ENUM('kg', 'pieces', 'litres'), DEFAULT 'kg')
- `status` (ENUM('draft', 'active', 'requested', 'scheduled', 'completed', 'cancelled'))
- `pickup_address` / `pickup_latitude` / `pickup_longitude` / `pickup_city`: Pickup location.
- `images` (JSON, NOT NULL): Cloudinary image URL array.
- `reward_points_earned` (INT UNSIGNED, DEFAULT 0): Calculated points awarded.

### 3.8 `pickup_requests`
Logistics collection state machine requests initiated by factories.
- `id` (BIGINT UNSIGNED, PK, AUTO_INCREMENT)
- `waste_listing_id` (BIGINT UNSIGNED, FK -> `waste_listings.id` ON DELETE CASCADE)
- `factory_id` (BIGINT UNSIGNED, FK -> `factories.id` ON DELETE RESTRICT)
- `user_id` (BIGINT UNSIGNED, FK -> `users.id` ON DELETE RESTRICT): Lister profile link.
- `status` (ENUM('pending', 'requested', 'accepted', 'rejected', 'scheduled', 'driver_assigned', 'in_transit', 'arrived', 'collected', 'processing', 'recycled', 'completed', 'cancelled'))
- `offered_price` (DECIMAL(10,2), DEFAULT NULL): Commercial offer payout in INR.
- `driver_name` / `driver_phone` / `vehicle_number`: Assigned driver details.
- `truck_lat` / `truck_lng` (DECIMAL(10,7), DEFAULT NULL): Live driver GPS coordinates.
- `actual_weight_kg` (DECIMAL(8,2), DEFAULT NULL): Verified weight recorded upon collection.
- `completed_at` (DATETIME, DEFAULT NULL): Completion timestamp.

### 3.9 `processing_status`
Post-collection material recycling treatment stages.
- `id` (BIGINT UNSIGNED, PK, AUTO_INCREMENT)
- `pickup_request_id` (BIGINT UNSIGNED, FK -> `pickup_requests.id` ON DELETE CASCADE)
- `stage` (ENUM('received', 'sorting', 'processing', 'recycled'))
- `note` (TEXT, DEFAULT NULL): Stage notes.
- `updated_by` (BIGINT UNSIGNED, FK -> `users.id` ON DELETE RESTRICT): Factory worker user ID.

### 3.10 `reward_transactions`
Auditable points and monetary ledger.
- `id` (BIGINT UNSIGNED, PK, AUTO_INCREMENT)
- `user_id` (BIGINT UNSIGNED, FK -> `users.id` ON DELETE RESTRICT)
- `pickup_request_id` (BIGINT UNSIGNED, FK -> `pickup_requests.id` ON DELETE SET NULL)
- `type` (ENUM('credit', 'debit', 'redemption', 'bonus'))
- `points` (INT, NOT NULL): Earned (+) or redeemed (-) points.
- `balance_after` (INT UNSIGNED, NOT NULL): Computed snapshot balance.
- `amount` (DECIMAL(10,2), DEFAULT NULL): Cash INR payout value.

### 3.11 `notifications`
Persistent user notification inbox records.
- `id` (BIGINT UNSIGNED, PK, AUTO_INCREMENT)
- `user_id` (BIGINT UNSIGNED, FK -> `users.id` ON DELETE CASCADE)
- `title` / `body` (TEXT): Notification payload text.
- `type` (ENUM('request', 'status', 'reward', 'system', 'chat'))
- `reference_id` / `reference_type`: Associated entity reference link.
- `is_read` (TINYINT(1), DEFAULT 0): Read flag.

### 3.12 `chat_messages`
Direct in-app messages between recycler and driver/factory.
- `id` (BIGINT UNSIGNED, PK, AUTO_INCREMENT)
- `pickup_request_id` (BIGINT UNSIGNED, FK -> `pickup_requests.id` ON DELETE CASCADE)
- `sender_id` / `receiver_id` (BIGINT UNSIGNED, FK -> `users.id` ON DELETE RESTRICT)
- `message` (TEXT, NOT NULL): Message content.
- `is_read` (TINYINT(1), DEFAULT 0)

### 3.13 `factory_reviews`
Recycler reviews and ratings submitted for factory services.
- `id` (BIGINT UNSIGNED, PK, AUTO_INCREMENT)
- `factory_id` (BIGINT UNSIGNED, FK -> `factories.id` ON DELETE CASCADE)
- `user_id` (BIGINT UNSIGNED, FK -> `users.id` ON DELETE RESTRICT)
- `pickup_request_id` (BIGINT UNSIGNED, FK -> `pickup_requests.id` ON DELETE CASCADE)
- `rating` (TINYINT UNSIGNED, CHECK rating BETWEEN 1 AND 5): Star rating.
- `comment` (TEXT, DEFAULT NULL)

### 3.14 `admin_action_logs`
Audit log tracking administrator dashboard operations.
- `id` (BIGINT UNSIGNED, PK, AUTO_INCREMENT)
- `admin_id` (BIGINT UNSIGNED, FK -> `users.id` ON DELETE RESTRICT)
- `action` (VARCHAR(100), NOT NULL): Executed action.
- `target_type` / `target_id`: Targeted entity reference.

---

## 4. Enterprise Triggers & Data Automation

`schema.sql` defines 6 database triggers executed directly within MySQL:

1. **`trg_factory_reviews_insert`**: Automatically recalculates a factory's average rating and increments `total_reviews` upon review submission.
2. **`trg_factory_reviews_update`**: Recalculates average factory rating when an existing review score is updated.
3. **`trg_factory_reviews_delete`**: Recalculates factory rating and decrements `total_reviews` upon review deletion.
4. **`trg_reward_transactions_before_insert`**: Reads the user's current point balance and sets `balance_after` atomically prior to insertion.
5. **`trg_reward_transactions_after_insert`**: Atomically updates `users.reward_points` and `users.wallet_balance` after a transaction is committed.
6. **`trg_pickup_requests_after_update`**: Cascades status updates to waste listings upon scheduling/cancellation and automatically calculates reward points and issues points credit upon pickup completion.

---

## 5. Database Indexes & Performance Tuning

### Spatial & Location Indexes
- `idx_users_location`: B-Tree index on `users (latitude, longitude)` for nearby user searches.
- `idx_factories_location`: B-Tree index on `factories (latitude, longitude)` for geospatial radius queries.
- `idx_waste_listings_location`: B-Tree index on `waste_listings (pickup_latitude, pickup_longitude)` for factory pickup maps.

### Operational Query Indexes
- `idx_drivers_factory`: Index on `drivers (factory_id)`.
- `idx_otp_tokens_email_expires`: Composite index on `otp_tokens (email, expires_at)` for verification lookup.
- `idx_waste_listings_user_status`: Composite index on `waste_listings (user_id, status)` for user dashboard listings.
- `idx_pickup_requests_factory_status`: Composite index on `pickup_requests (factory_id, status)` for factory task management.
- `idx_notifications_user_unread`: Composite index on `notifications (user_id, is_read)` for unread inbox queries.
- `idx_chat_messages_request_created`: Composite index on `chat_messages (pickup_request_id, created_at)` for chronological chat history.

---

## 6. Database Management & Operational Scripts

The platform includes administrative scripts in `e:\ReCircle\backend\` to manage the database:

### 1. `schema.sql`
- **Location**: `e:\ReCircle\database\schema.sql`
- **Purpose**: Fully self-contained DDL script to create the `recircle` database, drop existing tables, create all 14 tables, define indexes, and install triggers.
- **Execution**:
  ```bash
  mysql -u root -p < database/schema.sql
  ```

### 2. `clean_db.py`
- **Location**: `e:\ReCircle\backend\clean_db.py`
- **Purpose**: Safely truncates operational tables (`pickup_requests`, `waste_listings`, `notifications`, `chat_messages`, `reward_transactions`), resets balances, and seeds default waste categories and demo listings for testing.
- **Execution**:
  ```bash
  python clean_db.py
  ```

### 3. `migrate_db.py`
- **Location**: `e:\ReCircle\backend\migrate_db.py`
- **Purpose**: Performs runtime schema consistency checks, ensures all factory user accounts have linked factory plant records, and repairs missing contacts.
- **Execution**:
  ```bash
  python migrate_db.py
  ```

---

## 7. Migration & Backup Procedures

### Export Full Database Backup
```bash
mysqldump -u root -p --routines --triggers recircle > recircle_backup_$(date +%Y%m%d).sql
```

### Restore Database Backup
```bash
mysql -u root -p recircle < recircle_backup.sql
```

---

*ReCircle Database Architecture Team &copy; 2026. All Rights Reserved.*
