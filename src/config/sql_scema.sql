 
CREATE TABLE `users` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `user_code` VARCHAR(30) DEFAULT NULL,
    `full_name` VARCHAR(150) NOT NULL,
    `email` VARCHAR(150) DEFAULT NULL,
    `mobile` VARCHAR(15) DEFAULT NULL,
    `password_hash` VARCHAR(255) NOT NULL,

    `status` ENUM('active','inactive','blocked')
        NOT NULL DEFAULT 'active',

    `email_verified` TINYINT(1) NOT NULL DEFAULT 0,
    `mobile_verified` TINYINT(1) NOT NULL DEFAULT 0,

    `user_role` ENUM('admin','production','delivery','manager','staff','customer')
        DEFAULT 'customer',

    `employee_role` ENUM('admin','production','delivery','manager','staff')
        DEFAULT NULL,

    `account_type` ENUM('customer','employee')
        NOT NULL DEFAULT 'customer',

    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
    `deleted_at` DATETIME DEFAULT NULL,
    `last_login_at` DATETIME DEFAULT NULL,

    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_user_code` (`user_code`),
    KEY `idx_user_mobile` (`mobile`),
    KEY `idx_user_email` (`email`),
    KEY `idx_user_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `employee_profiles` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` BIGINT UNSIGNED DEFAULT NULL,
  `employee_code` VARCHAR(30) NOT NULL,
  `first_name` VARCHAR(100) NOT NULL,
  `last_name` VARCHAR(100) DEFAULT NULL,
  `full_name` VARCHAR(150) NOT NULL,
  `mobile` VARCHAR(15) NOT NULL,
  `email` VARCHAR(150) DEFAULT NULL,
  `password_hash` VARCHAR(255) NOT NULL,
  `employee_role` ENUM('admin','production','delivery','manager','staff') NOT NULL DEFAULT 'staff',
  `designation` VARCHAR(100) DEFAULT NULL,
  `department` VARCHAR(100) DEFAULT NULL,
  `joining_date` DATE DEFAULT NULL,
  `alternate_mobile` VARCHAR(15) DEFAULT NULL,
  `address` TEXT DEFAULT NULL,
  `salary` DECIMAL(12,2) DEFAULT NULL,
  `employment_status` ENUM('active','inactive','terminated') NOT NULL DEFAULT 'active',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at` DATETIME DEFAULT NULL,
  `last_login_at` DATETIME DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_employee_code` (`employee_code`),
  UNIQUE KEY `uk_employee_mobile` (`mobile`),
  UNIQUE KEY `uk_employee_email` (`email`),
  UNIQUE KEY `uk_employee_profiles_user_id` (`user_id`),
  KEY `idx_employee_role` (`employee_role`),
  KEY `idx_employee_status` (`employment_status`),
  CONSTRAINT `fk_employee_profiles_user`
    FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `user_otp_logs` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` BIGINT UNSIGNED DEFAULT NULL,
  `mobile` VARCHAR(15) NOT NULL,
  `otp_hash` VARCHAR(255) NOT NULL,
  `purpose` ENUM('registration','login','password_reset','mobile_verification','order_delivery','other','forgot_password') NOT NULL,
  `status` ENUM('pending','sent','verified','consumed','expired','failed','blocked') NOT NULL DEFAULT 'pending',
  `attempts` INT NOT NULL DEFAULT 0,
  `max_attempts` INT NOT NULL DEFAULT 5,
  `expires_at` DATETIME NOT NULL,
  `verified_at` DATETIME DEFAULT NULL,
  `sent_at` DATETIME DEFAULT NULL,
  `resend_count` INT NOT NULL DEFAULT 0,
  `provider` VARCHAR(100) DEFAULT NULL,
  `provider_message_id` VARCHAR(150) DEFAULT NULL,
  `ip_address` VARCHAR(45) DEFAULT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_mobile` (`mobile`),
  KEY `idx_purpose` (`purpose`),
  KEY `idx_status` (`status`),
  KEY `idx_expires_at` (`expires_at`),
  KEY `idx_mobile_purpose_status` (`mobile`,`purpose`,`status`),
  KEY `idx_created_at` (`created_at`),
  CONSTRAINT `fk_user_otp_logs_user`
    FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `password_reset_tokens` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `account_id` BIGINT UNSIGNED NOT NULL,
  `account_type` ENUM('customer','employee') NOT NULL,
  `email` VARCHAR(150) DEFAULT NULL,
  `mobile` VARCHAR(15) DEFAULT NULL,
  `token_hash` VARCHAR(255) NOT NULL,
  `expires_at` DATETIME NOT NULL,
  `used_at` DATETIME DEFAULT NULL,
  `attempts` INT NOT NULL DEFAULT 0,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_reset_token_hash` (`token_hash`),
  KEY `idx_reset_account` (`account_id`,`account_type`),
  KEY `idx_reset_expiry` (`expires_at`),
  KEY `idx_reset_created` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `system_logs` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    `log_type` ENUM('activity', 'error', 'warning', 'info', 'security')
        NOT NULL DEFAULT 'activity',
    `module` VARCHAR(100) DEFAULT NULL,
    `action` VARCHAR(150) NOT NULL,
    `user_id` BIGINT UNSIGNED DEFAULT NULL,
    `account_type` ENUM('customer', 'employee', 'system') DEFAULT 'system',
    `user_role` VARCHAR(50) DEFAULT NULL,
    `description` TEXT DEFAULT NULL,
    `request_method` VARCHAR(10) DEFAULT NULL,
    `request_url` VARCHAR(500) DEFAULT NULL,
    `ip_address` VARCHAR(45) DEFAULT NULL,
    `user_agent` TEXT DEFAULT NULL,
    `status` ENUM('success', 'failed') DEFAULT NULL,
    `error_message` TEXT DEFAULT NULL,
    `error_stack` TEXT DEFAULT NULL,
    `additional_data` JSON DEFAULT NULL,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX `idx_system_logs_type` (`log_type`),
    INDEX `idx_system_logs_module` (`module`),
    INDEX `idx_system_logs_user` (`user_id`),
    INDEX `idx_system_logs_action` (`action`),
    INDEX `idx_system_logs_created_at` (`created_at`),
    INDEX `idx_system_logs_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


CREATE TABLE `products` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `category_name` varchar(150) NOT NULL,
  `category_slug` varchar(180) NOT NULL,
  `category_code` varchar(30) NOT NULL,
  `description` text DEFAULT NULL,
  `product_code` varchar(50) NOT NULL,
  `product_name` varchar(200) NOT NULL,
  `slug` varchar(220) NOT NULL,
  `short_description` varchar(500) DEFAULT NULL,
  `manufacturer` varchar(150) DEFAULT NULL,
  `brand` varchar(150) DEFAULT NULL,
  `model_number` varchar(100) DEFAULT NULL,
  `hsn_code` varchar(30) DEFAULT NULL,
  `sku` varchar(100) DEFAULT NULL,
  `unit` varchar(30) NOT NULL DEFAULT 'piece',
  `mrp` decimal(12,2) NOT NULL DEFAULT 0.00,
  `selling_price` decimal(12,2) NOT NULL DEFAULT 0.00,
  `discount_type` enum('none','percentage','fixed') NOT NULL DEFAULT 'none',
  `discount_value` decimal(12,2) NOT NULL DEFAULT 0.00,
  `tax_percentage` decimal(5,2) NOT NULL DEFAULT 0.00,
  `tax_inclusive` tinyint(1) NOT NULL DEFAULT 1,
  `weight` decimal(10,3) DEFAULT NULL,
  `weight_unit` varchar(20) DEFAULT NULL,
  `specifications` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`specifications`)),
  `lab_code` varchar(100) DEFAULT NULL,
  `meta_title` varchar(255) DEFAULT NULL,
  `meta_description` text DEFAULT NULL,
  `is_featured` tinyint(1) NOT NULL DEFAULT 0,
  `is_offer` tinyint(1) NOT NULL DEFAULT 0,
  `status` enum('active','inactive','draft') NOT NULL DEFAULT 'active',
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime DEFAULT NULL ON UPDATE current_timestamp(),
  `deleted_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_product_code` (`product_code`),
  UNIQUE KEY `uk_product_slug` (`slug`),
  UNIQUE KEY `uk_product_sku` (`sku`),
  KEY `idx_category_code` (`category_code`),
  KEY `idx_category_slug` (`category_slug`),
  KEY `idx_product_status` (`status`),
  KEY `idx_product_featured` (`is_featured`),
  KEY `idx_product_offer` (`is_offer`),
  KEY `idx_product_created` (`created_at`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci


CREATE TABLE IF NOT EXISTS `product_images` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `product_id` BIGINT UNSIGNED NOT NULL,
  `image_path` VARCHAR(255) NOT NULL,
  `image_alt` VARCHAR(255) DEFAULT NULL,
  `is_primary` TINYINT(1) NOT NULL DEFAULT 0,
  `sort_order` INT NOT NULL DEFAULT 0,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_product_id` (`product_id`),
  KEY `idx_product_primary` (`product_id`, `is_primary`),
  KEY `idx_sort_order` (`sort_order`),
  CONSTRAINT `fk_product_images_product`
    FOREIGN KEY (`product_id`)
    REFERENCES `products` (`id`)
    ON DELETE CASCADE
    ON UPDATE CASCADE
) ENGINE=InnoDB
DEFAULT CHARSET=utf8mb4
COLLATE=utf8mb4_unicode_ci;



CREATE TABLE `customer_addresses` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `customer_id` BIGINT UNSIGNED NOT NULL,

  `address_type` ENUM('home','office','other') NOT NULL DEFAULT 'home',

  `first_name` VARCHAR(100) NOT NULL,
  `last_name` VARCHAR(100) DEFAULT NULL,
  `contact_name` VARCHAR(150) NOT NULL,
  `contact_mobile` VARCHAR(15) NOT NULL,
  `alternative_mobile` VARCHAR(15) DEFAULT NULL,

  `address_line1` VARCHAR(255) NOT NULL,
  `address_line2` VARCHAR(255) DEFAULT NULL,
  `landmark` VARCHAR(255) DEFAULT NULL,

  `city` VARCHAR(100) NOT NULL,
  `state` VARCHAR(100) NOT NULL,
  `country` VARCHAR(100) NOT NULL DEFAULT 'India',
  `pincode` VARCHAR(10) NOT NULL,

  `latitude` DECIMAL(10,7) DEFAULT NULL,
  `longitude` DECIMAL(10,7) DEFAULT NULL,
  `map_location_url` VARCHAR(500) DEFAULT NULL,

  `location_accuracy_meters` DECIMAL(10,2) DEFAULT NULL,
  `location_captured_at` DATETIME DEFAULT NULL,
  `location_source` ENUM('manual','gps','map') NOT NULL DEFAULT 'manual',

  `delivery_instructions` TEXT DEFAULT NULL,

  `is_default` TINYINT(1) NOT NULL DEFAULT 0,
  `is_verified` TINYINT(1) NOT NULL DEFAULT 0,
  `status` TINYINT(1) NOT NULL DEFAULT 1,

  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,

  PRIMARY KEY (`id`),

  KEY `idx_customer_id` (`customer_id`),
  KEY `idx_customer_default` (`customer_id`,`is_default`),
  KEY `idx_address_status` (`status`),
  KEY `idx_customer_active` (`customer_id`,`status`),

  CONSTRAINT `fk_customer_addresses_user`
    FOREIGN KEY (`customer_id`)
    REFERENCES `users` (`id`)
    ON UPDATE CASCADE
) ENGINE=InnoDB
DEFAULT CHARSET=utf8mb4
COLLATE=utf8mb4_unicode_ci;

USE vayvafdms;

SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS cod_settlement_items;
DROP TABLE IF EXISTS cod_collection_records;
DROP TABLE IF EXISTS cod_settlements;
DROP TABLE IF EXISTS payment_transactions;
DROP TABLE IF EXISTS order_status_history;
DROP TABLE IF EXISTS order_items;
DROP TABLE IF EXISTS orders;

SET FOREIGN_KEY_CHECKS = 1;


-- =====================================================
-- TABLE 1: ORDERS
-- =====================================================
 

-- =====================================================
-- TABLE 2: ORDER ITEMS
-- =====================================================

CREATE TABLE order_items (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,

    order_id BIGINT UNSIGNED NOT NULL,
    product_id BIGINT UNSIGNED DEFAULT NULL,

    product_code VARCHAR(50) DEFAULT NULL,
    product_name VARCHAR(255) NOT NULL,
    product_image VARCHAR(500) DEFAULT NULL,

    unit_price DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    quantity INT UNSIGNED NOT NULL,

    discount_amount DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    tax_percentage DECIMAL(5,2) NOT NULL DEFAULT 0.00,
    tax_amount DECIMAL(12,2) NOT NULL DEFAULT 0.00,

    line_total DECIMAL(12,2) NOT NULL DEFAULT 0.00,

    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (id),

    KEY idx_order_items_order (order_id),
    KEY idx_order_items_product (product_id),

    CONSTRAINT fk_order_items_order
        FOREIGN KEY (order_id)
        REFERENCES orders(id)
        ON DELETE CASCADE

) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- =====================================================
-- TABLE 3: ORDER STATUS HISTORY
-- =====================================================

CREATE TABLE order_status_history (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,

    order_id BIGINT UNSIGNED NOT NULL,

    old_status VARCHAR(50) DEFAULT NULL,
    new_status VARCHAR(50) NOT NULL,

    changed_by BIGINT UNSIGNED DEFAULT NULL,
    changed_by_role VARCHAR(50) DEFAULT NULL,

    reason TEXT DEFAULT NULL,
    remarks TEXT DEFAULT NULL,

    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (id),

    KEY idx_status_history_order (order_id),
    KEY idx_status_history_changed_by (changed_by),
    KEY idx_status_history_created_at (created_at),

    CONSTRAINT fk_status_history_order
        FOREIGN KEY (order_id)
        REFERENCES orders(id)
        ON DELETE CASCADE

) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- =====================================================
-- TABLE 4: PAYMENT TRANSACTIONS
-- =====================================================

CREATE TABLE payment_transactions (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,

    order_id BIGINT UNSIGNED NOT NULL,
    attempt_number INT UNSIGNED NOT NULL DEFAULT 1,

    gateway_name VARCHAR(100) DEFAULT NULL,
    gateway_order_id VARCHAR(255) DEFAULT NULL,
    gateway_payment_id VARCHAR(255) DEFAULT NULL,
    gateway_signature VARCHAR(500) DEFAULT NULL,

    idempotency_key VARCHAR(255) DEFAULT NULL,

    amount DECIMAL(12,2) NOT NULL,
    currency VARCHAR(10) NOT NULL DEFAULT 'INR',

    payment_method VARCHAR(50) DEFAULT NULL,
    collected_by BIGINT UNSIGNED DEFAULT NULL,

    collection_type ENUM(
        'online_gateway',
        'cod_cash',
        'cod_upi',
        'cod_other'
    ) DEFAULT NULL,

    transaction_status ENUM(
        'initiated',
        'pending',
        'success',
        'failed',
        'cancelled'
    ) NOT NULL DEFAULT 'initiated',

    settlement_status ENUM(
        'not_applicable',
        'pending',
        'settled',
        'disputed'
    ) NOT NULL DEFAULT 'not_applicable',

    settlement_id BIGINT UNSIGNED DEFAULT NULL,

    gateway_response LONGTEXT DEFAULT NULL,
    failure_reason TEXT DEFAULT NULL,

    initiated_at DATETIME DEFAULT NULL,
    completed_at DATETIME DEFAULT NULL,

    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (id),

    KEY idx_payment_transactions_order (order_id),
    KEY idx_payment_transactions_status (transaction_status),
    KEY idx_payment_transactions_gateway_order (gateway_order_id),
    KEY idx_payment_transactions_collector (collected_by),
    KEY idx_payment_transactions_settlement (settlement_id),
    KEY idx_payment_transactions_created (created_at),

    UNIQUE KEY uk_payment_gateway_payment_id (gateway_payment_id),
    UNIQUE KEY uk_payment_idempotency (idempotency_key),

    CONSTRAINT fk_payment_transactions_order
        FOREIGN KEY (order_id)
        REFERENCES orders(id)
        ON DELETE CASCADE

) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- =====================================================
-- TABLE 5: COD COLLECTION RECORDS
-- =====================================================

CREATE TABLE cod_collection_records (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,

    order_id BIGINT UNSIGNED NOT NULL,
    payment_transaction_id BIGINT UNSIGNED NOT NULL,

    delivery_agent_id BIGINT UNSIGNED NOT NULL,

    expected_amount DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    collected_amount DECIMAL(12,2) NOT NULL DEFAULT 0.00,

    collection_method ENUM(
        'cash',
        'upi',
        'other'
    ) NOT NULL DEFAULT 'cash',

    collection_status ENUM(
        'pending',
        'collected',
        'partially_collected',
        'failed',
        'disputed'
    ) NOT NULL DEFAULT 'pending',

    collected_at DATETIME DEFAULT NULL,

    collection_reference VARCHAR(255) DEFAULT NULL,
    remarks TEXT DEFAULT NULL,

    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (id),

    UNIQUE KEY uk_cod_collection_transaction (payment_transaction_id),

    KEY idx_cod_collection_order (order_id),
    KEY idx_cod_collection_agent (delivery_agent_id),
    KEY idx_cod_collection_status (collection_status),
    KEY idx_cod_collection_date (collected_at),

    CONSTRAINT fk_cod_collection_order
        FOREIGN KEY (order_id)
        REFERENCES orders(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_cod_collection_transaction
        FOREIGN KEY (payment_transaction_id)
        REFERENCES payment_transactions(id)
        ON DELETE CASCADE

) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- =====================================================
-- TABLE 6: COD SETTLEMENTS
-- =====================================================

CREATE TABLE cod_settlements (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,

    settlement_number VARCHAR(50) NOT NULL,

    delivery_agent_id BIGINT UNSIGNED NOT NULL,

    total_orders INT UNSIGNED NOT NULL DEFAULT 0,

    expected_amount DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    submitted_amount DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    verified_amount DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    discrepancy_amount DECIMAL(12,2) NOT NULL DEFAULT 0.00,

    settlement_method ENUM(
        'cash',
        'upi',
        'bank_transfer',
        'other'
    ) DEFAULT NULL,

    settlement_status ENUM(
        'draft',
        'submitted',
        'verified',
        'rejected',
        'partially_verified'
    ) NOT NULL DEFAULT 'draft',

    submitted_at DATETIME DEFAULT NULL,
    verified_at DATETIME DEFAULT NULL,

    verified_by BIGINT UNSIGNED DEFAULT NULL,

    remarks TEXT DEFAULT NULL,
    verification_remarks TEXT DEFAULT NULL,

    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (id),

    UNIQUE KEY uk_cod_settlement_number (settlement_number),

    KEY idx_cod_settlement_agent (delivery_agent_id),
    KEY idx_cod_settlement_status (settlement_status),
    KEY idx_cod_settlement_date (submitted_at),
    KEY idx_cod_settlement_verified_by (verified_by)

) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- =====================================================
-- TABLE 7: COD SETTLEMENT ITEMS
-- =====================================================

CREATE TABLE cod_settlement_items (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,

    settlement_id BIGINT UNSIGNED NOT NULL,
    payment_transaction_id BIGINT UNSIGNED NOT NULL,
    order_id BIGINT UNSIGNED NOT NULL,

    collected_amount DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    submitted_amount DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    verified_amount DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    discrepancy_amount DECIMAL(12,2) NOT NULL DEFAULT 0.00,

    verification_status ENUM(
        'pending',
        'verified',
        'disputed'
    ) NOT NULL DEFAULT 'pending',

    remarks TEXT DEFAULT NULL,

    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (id),

    UNIQUE KEY uk_cod_settlement_transaction (payment_transaction_id),

    KEY idx_cod_settlement_items_settlement (settlement_id),
    KEY idx_cod_settlement_items_order (order_id),
    KEY idx_cod_settlement_items_status (verification_status),

    CONSTRAINT fk_cod_settlement_items_settlement
        FOREIGN KEY (settlement_id)
        REFERENCES cod_settlements(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_cod_settlement_items_transaction
        FOREIGN KEY (payment_transaction_id)
        REFERENCES payment_transactions(id),

    CONSTRAINT fk_cod_settlement_items_order
        FOREIGN KEY (order_id)
        REFERENCES orders(id)

) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- =====================================================
-- COMPLETE
-- =====================================================

SELECT 'Orders module tables created successfully' AS message;

USE vayvafdms;

SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS cod_settlement_items;
DROP TABLE IF EXISTS cod_collection_records;
DROP TABLE IF EXISTS cod_settlements;
DROP TABLE IF EXISTS payment_transactions;
DROP TABLE IF EXISTS order_status_history;
DROP TABLE IF EXISTS order_items;
DROP TABLE IF EXISTS orders;

SET FOREIGN_KEY_CHECKS = 1;

CREATE TABLE orders (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    order_number VARCHAR(50) NOT NULL,

    customer_id BIGINT UNSIGNED NOT NULL,

    -- FULL DELIVERY ADDRESS SNAPSHOT
    address_type VARCHAR(30) DEFAULT NULL,
    first_name VARCHAR(150) DEFAULT NULL,
    last_name VARCHAR(150) DEFAULT NULL,
    contact_name VARCHAR(150) DEFAULT NULL,
    contact_mobile VARCHAR(20) NOT NULL,
    alternative_mobile VARCHAR(20) DEFAULT NULL,

    address_line1 VARCHAR(500) NOT NULL,
    address_line2 VARCHAR(500) DEFAULT NULL,
    landmark VARCHAR(255) DEFAULT NULL,

    city VARCHAR(150) DEFAULT NULL,
    state VARCHAR(150) DEFAULT NULL,
    country VARCHAR(100) DEFAULT NULL,
    pincode VARCHAR(20) DEFAULT NULL,

    latitude DECIMAL(11,8) DEFAULT NULL,
    longitude DECIMAL(11,8) DEFAULT NULL,

    map_location_url VARCHAR(1000) DEFAULT NULL,
    location_accuracy_meters DECIMAL(10,2) DEFAULT NULL,
    location_captured_at DATETIME DEFAULT NULL,
    location_source VARCHAR(50) DEFAULT NULL,

    delivery_instructions TEXT DEFAULT NULL,

    order_date DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    expected_delivery_date DATETIME DEFAULT NULL,
    delivery_date DATETIME DEFAULT NULL,

    order_status ENUM(
        'order_placed',
        'payment_pending',
        'payment_failed',
        'confirmed',
        'rejected',
        'processing',
        'ready_for_dispatch',
        'assigned',
        'accepted',
        'picked_up',
        'out_for_delivery',
        'delivery_attempted',
        'rescheduled',
        'return_initiated',
        'returned',
        'delivered',
        'cancelled',
        'refund_initiated',
        'refunded'
    ) NOT NULL DEFAULT 'order_placed',

    payment_method ENUM('online','cod') NOT NULL,

    payment_status ENUM(
        'pending',
        'initiated',
        'paid',
        'failed',
        'cancelled',
        'partially_refunded',
        'refunded'
    ) NOT NULL DEFAULT 'pending',

    subtotal DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    discount_amount DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    coupon_discount DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    tax_amount DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    delivery_charge DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    grand_total DECIMAL(12,2) NOT NULL DEFAULT 0.00,

    cod_amount DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    paid_amount DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    payment_due_amount DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    payment_received_amount DECIMAL(12,2) NOT NULL DEFAULT 0.00,

    payment_completed_at DATETIME DEFAULT NULL,
    payment_reference VARCHAR(150) DEFAULT NULL,

    delivery_agent_id BIGINT UNSIGNED DEFAULT NULL,

    payment_collection_status ENUM(
        'not_applicable',
        'pending_collection',
        'collected',
        'partially_collected',
        'collection_disputed',
        'settlement_pending',
        'settled'
    ) NOT NULL DEFAULT 'not_applicable',

    settlement_id BIGINT UNSIGNED DEFAULT NULL,

    coupon_id BIGINT UNSIGNED DEFAULT NULL,
    coupon_code VARCHAR(100) DEFAULT NULL,

    customer_notes TEXT DEFAULT NULL,
    rejection_reason TEXT DEFAULT NULL,
    cancellation_reason TEXT DEFAULT NULL,

    cancelled_by BIGINT UNSIGNED DEFAULT NULL,
    cancelled_at DATETIME DEFAULT NULL,

    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (id),

    UNIQUE KEY uk_orders_order_number (order_number),

    KEY idx_orders_customer (customer_id),
    KEY idx_orders_status (order_status),
    KEY idx_orders_payment_status (payment_status),
    KEY idx_orders_payment_method (payment_method),
    KEY idx_orders_delivery_agent (delivery_agent_id),
    KEY idx_orders_order_date (order_date),
    KEY idx_orders_collection_status (payment_collection_status),
    KEY idx_orders_coupon (coupon_id)

) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

ALTER TABLE orders
ADD COLUMN address_type VARCHAR(30) DEFAULT NULL
AFTER customer_id;


ALTER TABLE orders
ADD COLUMN first_name VARCHAR(150) DEFAULT NULL,
ADD COLUMN coupon_code VARCHAR(150) DEFAULT NULL,
ADD COLUMN last_name VARCHAR(150) DEFAULT NULL,
ADD COLUMN contact_name VARCHAR(150) DEFAULT NULL,
ADD COLUMN contact_mobile VARCHAR(20) DEFAULT NULL,
ADD COLUMN alternative_mobile VARCHAR(20) DEFAULT NULL,

ADD COLUMN address_line1 VARCHAR(500) DEFAULT NULL,
ADD COLUMN address_line2 VARCHAR(500) DEFAULT NULL,
ADD COLUMN landmark VARCHAR(255) DEFAULT NULL,

ADD COLUMN city VARCHAR(150) DEFAULT NULL,
ADD COLUMN state VARCHAR(150) DEFAULT NULL,
ADD COLUMN country VARCHAR(100) DEFAULT NULL,
ADD COLUMN pincode VARCHAR(20) DEFAULT NULL,

ADD COLUMN latitude DECIMAL(11,8) DEFAULT NULL,
ADD COLUMN longitude DECIMAL(11,8) DEFAULT NULL,

ADD COLUMN map_location_url VARCHAR(1000) DEFAULT NULL,
ADD COLUMN location_accuracy_meters DECIMAL(10,2) DEFAULT NULL,
ADD COLUMN location_captured_at DATETIME DEFAULT NULL,
ADD COLUMN location_source VARCHAR(50) DEFAULT NULL,

ADD COLUMN delivery_instructions TEXT DEFAULT NULL;
ALTER TABLE orders
MODIFY COLUMN contact_mobile VARCHAR(20) NOT NULL,
MODIFY COLUMN address_line1 VARCHAR(500) NOT NULL;

ALTER TABLE payment_transactions
ADD UNIQUE KEY uk_payment_order_attempt (
    order_id,
    attempt_number
);




CREATE TABLE delivery_assignments (

    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,

    order_id BIGINT UNSIGNED NOT NULL,

    delivery_person_id BIGINT UNSIGNED NOT NULL,

    assigned_by BIGINT UNSIGNED NOT NULL,

    assignment_number INT UNSIGNED NOT NULL DEFAULT 1,

    assignment_status ENUM(
        'pending',
        'accepted',
        'rejected',
        'cancelled',
        'picked_up',
        'completed'
    ) NOT NULL DEFAULT 'pending',

    assigned_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    responded_at DATETIME DEFAULT NULL,

    picked_up_at DATETIME DEFAULT NULL,

    completed_at DATETIME DEFAULT NULL,

    rejection_reason TEXT DEFAULT NULL,

    reassignment_reason TEXT DEFAULT NULL,

    remarks TEXT DEFAULT NULL,

    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    updated_at DATETIME DEFAULT NULL
        ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (id),

    UNIQUE KEY uk_order_assignment_number (
        order_id,
        assignment_number
    ),

    KEY idx_order_id (order_id),

    KEY idx_delivery_person (delivery_person_id),

    KEY idx_assigned_by (assigned_by),

    KEY idx_assignment_status (assignment_status),

    KEY idx_delivery_dashboard (
        delivery_person_id,
        assignment_status,
        assigned_at
    ),

    KEY idx_order_assignment (
        order_id,
        assignment_number
    ),

    CONSTRAINT fk_delivery_assignments_order
        FOREIGN KEY (order_id)
        REFERENCES orders(id)
        ON DELETE CASCADE
        ON UPDATE CASCADE

) ENGINE=InnoDB
DEFAULT CHARSET=utf8mb4
COLLATE=utf8mb4_unicode_ci;

CREATE TABLE cod_collections (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,

    collection_number VARCHAR(50) NOT NULL,

    order_id BIGINT UNSIGNED NOT NULL,
    delivery_person_id BIGINT UNSIGNED NOT NULL,

    expected_amount DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    collected_amount DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    pending_amount DECIMAL(12,2) NOT NULL DEFAULT 0.00,

    collection_status ENUM(
        'pending',
        'partial',
        'collected',
        'discrepancy',
        'waived'
    ) NOT NULL DEFAULT 'pending',

    collection_method ENUM(
        'cash',
        'upi',
        'other'
    ) NOT NULL DEFAULT 'cash',

    collected_at DATETIME DEFAULT NULL,

    remarks TEXT DEFAULT NULL,

    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (id),

    UNIQUE KEY uq_cod_collection_number (collection_number),
    UNIQUE KEY uq_cod_collection_order (order_id),

    KEY idx_cod_delivery_person (
        delivery_person_id,
        collection_status
    ),

    KEY idx_cod_collection_status (collection_status),

    CONSTRAINT fk_cod_collection_order
        FOREIGN KEY (order_id)
        REFERENCES orders(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

    CONSTRAINT fk_cod_collection_delivery_person
        FOREIGN KEY (delivery_person_id)
        REFERENCES users(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT

) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;























































































// new

SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS cash_ledger_entries;
DROP TABLE IF EXISTS cash_settlement_items;
DROP TABLE IF EXISTS cash_settlements;
DROP TABLE IF EXISTS delivery_history;
DROP TABLE IF EXISTS cod_collections;
DROP TABLE IF EXISTS delivery_assignments;

SET FOREIGN_KEY_CHECKS = 1;


CREATE TABLE delivery_assignments (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    order_id BIGINT UNSIGNED NOT NULL,
    delivery_person_id BIGINT UNSIGNED NOT NULL,
    assigned_by BIGINT UNSIGNED NOT NULL,
    assignment_number INT NOT NULL DEFAULT 1,

    assignment_status ENUM(
        'pending','accepted','rejected','cancelled','picked_up','completed'
    ) NOT NULL DEFAULT 'pending',

    assigned_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    responded_at DATETIME DEFAULT NULL,
    picked_up_at DATETIME DEFAULT NULL,
    completed_at DATETIME DEFAULT NULL,

    rejection_reason VARCHAR(500) DEFAULT NULL,
    reassignment_reason VARCHAR(500) DEFAULT NULL,
    remarks TEXT DEFAULT NULL,

    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (id),
    UNIQUE KEY uq_da_order_assignment (order_id, assignment_number),
    KEY idx_da_person_status (delivery_person_id, assignment_status),
    KEY idx_da_assigned_by (assigned_by),

    CONSTRAINT fk_da_order
        FOREIGN KEY (order_id) REFERENCES orders(id)
        ON UPDATE CASCADE ON DELETE RESTRICT,

    CONSTRAINT fk_da_person
        FOREIGN KEY (delivery_person_id) REFERENCES users(id)
        ON UPDATE CASCADE ON DELETE RESTRICT,

    CONSTRAINT fk_da_assigner
        FOREIGN KEY (assigned_by) REFERENCES users(id)
        ON UPDATE CASCADE ON DELETE RESTRICT

) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE cod_collections (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    collection_number VARCHAR(50) NOT NULL,
    order_id BIGINT UNSIGNED NOT NULL,
    delivery_person_id BIGINT UNSIGNED NOT NULL,

    expected_amount DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    collected_amount DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    pending_amount DECIMAL(12,2) NOT NULL DEFAULT 0.00,

    collection_status ENUM(
        'pending','partial','collected','discrepancy','waived'
    ) NOT NULL DEFAULT 'pending',

    collection_method ENUM('cash','upi','other') NOT NULL DEFAULT 'cash',
    collected_at DATETIME DEFAULT NULL,
    remarks TEXT DEFAULT NULL,

    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (id),
    UNIQUE KEY uq_cc_number (collection_number),
    UNIQUE KEY uq_cc_order (order_id),
    KEY idx_cc_person_status (delivery_person_id, collection_status),

    CONSTRAINT fk_cc_order
        FOREIGN KEY (order_id) REFERENCES orders(id)
        ON UPDATE CASCADE ON DELETE RESTRICT,

    CONSTRAINT fk_cc_person
        FOREIGN KEY (delivery_person_id) REFERENCES users(id)
        ON UPDATE CASCADE ON DELETE RESTRICT

) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE delivery_history (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    order_id BIGINT UNSIGNED NOT NULL,
    assignment_id BIGINT UNSIGNED DEFAULT NULL,
    delivery_person_id BIGINT UNSIGNED DEFAULT NULL,

    event_type ENUM(
        'assigned','accepted','rejected','picked_up',
        'out_for_delivery','otp_generated','otp_verified',
        'delivery_attempted','rescheduled',
        'return_initiated','returned','delivered'
    ) NOT NULL,

    attempt_number INT NOT NULL DEFAULT 0,

    otp_hash VARCHAR(255) DEFAULT NULL,
    otp_expires_at DATETIME DEFAULT NULL,
    otp_verified_at DATETIME DEFAULT NULL,
    otp_attempts INT NOT NULL DEFAULT 0,

    otp_status ENUM(
        'not_required','pending','verified','expired','failed'
    ) NOT NULL DEFAULT 'not_required',

    failure_reason VARCHAR(500) DEFAULT NULL,
    rescheduled_date DATETIME DEFAULT NULL,
    latitude DECIMAL(10,7) DEFAULT NULL,
    longitude DECIMAL(10,7) DEFAULT NULL,
    remarks TEXT DEFAULT NULL,

    event_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (id),

    KEY idx_dh_order_time (order_id, event_time),
    KEY idx_dh_assignment (assignment_id),
    KEY idx_dh_person (delivery_person_id),

    CONSTRAINT fk_dh_order
        FOREIGN KEY (order_id) REFERENCES orders(id)
        ON UPDATE CASCADE ON DELETE RESTRICT,

    CONSTRAINT fk_dh_assignment
        FOREIGN KEY (assignment_id) REFERENCES delivery_assignments(id)
        ON UPDATE CASCADE ON DELETE SET NULL,

    CONSTRAINT fk_dh_person
        FOREIGN KEY (delivery_person_id) REFERENCES users(id)
        ON UPDATE CASCADE ON DELETE SET NULL

) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE cash_settlements (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    settlement_number VARCHAR(50) NOT NULL,

    settlement_type ENUM(
        'delivery_to_manager','manager_to_admin'
    ) NOT NULL,

    from_user_id BIGINT UNSIGNED NOT NULL,
    to_user_id BIGINT UNSIGNED NOT NULL,

    total_amount DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    submitted_amount DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    received_amount DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    difference_amount DECIMAL(12,2) NOT NULL DEFAULT 0.00,

    settlement_status ENUM(
        'draft','submitted','partially_received',
        'received','disputed','cancelled'
    ) NOT NULL DEFAULT 'draft',

    submitted_at DATETIME DEFAULT NULL,
    confirmed_at DATETIME DEFAULT NULL,
    confirmed_by BIGINT UNSIGNED DEFAULT NULL,
    receipt_number VARCHAR(50) DEFAULT NULL,
    remarks TEXT DEFAULT NULL,

    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (id),
    UNIQUE KEY uq_cs_number (settlement_number),
    UNIQUE KEY uq_cs_receipt (receipt_number),

    KEY idx_cs_from_status (from_user_id, settlement_status),
    KEY idx_cs_to_status (to_user_id, settlement_status),
    KEY idx_cs_type (settlement_type),

    CONSTRAINT fk_cs_from_user
        FOREIGN KEY (from_user_id) REFERENCES users(id)
        ON UPDATE CASCADE ON DELETE RESTRICT,

    CONSTRAINT fk_cs_to_user
        FOREIGN KEY (to_user_id) REFERENCES users(id)
        ON UPDATE CASCADE ON DELETE RESTRICT,

    CONSTRAINT fk_cs_confirmed_by
        FOREIGN KEY (confirmed_by) REFERENCES users(id)
        ON UPDATE CASCADE ON DELETE RESTRICT

) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE cash_settlement_items (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,

    settlement_id BIGINT UNSIGNED NOT NULL,
    cod_collection_id BIGINT UNSIGNED NOT NULL,
    order_id BIGINT UNSIGNED NOT NULL,

    amount DECIMAL(12,2) NOT NULL DEFAULT 0.00,

    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (id),

    UNIQUE KEY uq_csi_settlement_collection (
        settlement_id, cod_collection_id
    ),

    KEY idx_csi_order (order_id),
    KEY idx_csi_collection (cod_collection_id),

    CONSTRAINT fk_csi_settlement
        FOREIGN KEY (settlement_id) REFERENCES cash_settlements(id)
        ON UPDATE CASCADE ON DELETE RESTRICT,

    CONSTRAINT fk_csi_collection
        FOREIGN KEY (cod_collection_id) REFERENCES cod_collections(id)
        ON UPDATE CASCADE ON DELETE RESTRICT,

    CONSTRAINT fk_csi_order
        FOREIGN KEY (order_id) REFERENCES orders(id)
        ON UPDATE CASCADE ON DELETE RESTRICT

) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE cash_ledger_entries (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,

    transaction_number VARCHAR(50) NOT NULL,

    order_id BIGINT UNSIGNED DEFAULT NULL,
    cod_collection_id BIGINT UNSIGNED DEFAULT NULL,
    settlement_id BIGINT UNSIGNED DEFAULT NULL,

    transaction_type ENUM(
        'cod_collection','cash_transfer_out',
        'cash_transfer_in','adjustment','refund','write_off'
    ) NOT NULL,

    from_user_id BIGINT UNSIGNED DEFAULT NULL,
    to_user_id BIGINT UNSIGNED DEFAULT NULL,

    amount DECIMAL(12,2) NOT NULL DEFAULT 0.00,

    direction ENUM('credit','debit') NOT NULL,

    reference_number VARCHAR(100) DEFAULT NULL,
    description VARCHAR(500) DEFAULT NULL,

    transaction_status ENUM(
        'pending','confirmed','reversed'
    ) NOT NULL DEFAULT 'confirmed',

    created_by BIGINT UNSIGNED NOT NULL,
    confirmed_by BIGINT UNSIGNED DEFAULT NULL,

    transaction_date DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (id),

    UNIQUE KEY uq_cle_number (transaction_number),

    KEY idx_cle_order (order_id),
    KEY idx_cle_collection (cod_collection_id),
    KEY idx_cle_settlement (settlement_id),
    KEY idx_cle_from (from_user_id),
    KEY idx_cle_to (to_user_id),
    KEY idx_cle_date (transaction_date),

    CONSTRAINT fk_cle_order
        FOREIGN KEY (order_id) REFERENCES orders(id)
        ON UPDATE CASCADE ON DELETE RESTRICT,

    CONSTRAINT fk_cle_collection
        FOREIGN KEY (cod_collection_id) REFERENCES cod_collections(id)
        ON UPDATE CASCADE ON DELETE RESTRICT,

    CONSTRAINT fk_cle_settlement
        FOREIGN KEY (settlement_id) REFERENCES cash_settlements(id)
        ON UPDATE CASCADE ON DELETE RESTRICT,

    CONSTRAINT fk_cle_from_user
        FOREIGN KEY (from_user_id) REFERENCES users(id)
        ON UPDATE CASCADE ON DELETE RESTRICT,

    CONSTRAINT fk_cle_to_user
        FOREIGN KEY (to_user_id) REFERENCES users(id)
        ON UPDATE CASCADE ON DELETE RESTRICT,

    CONSTRAINT fk_cle_created_by
        FOREIGN KEY (created_by) REFERENCES users(id)
        ON UPDATE CASCADE ON DELETE RESTRICT,

    CONSTRAINT fk_cle_confirmed_by
        FOREIGN KEY (confirmed_by) REFERENCES users(id)
        ON UPDATE CASCADE ON DELETE RESTRICT

) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

ALTER TABLE cod_collections
ADD COLUMN settlement_id BIGINT UNSIGNED NULL AFTER remarks;
ALTER TABLE cash_settlement_items
ADD COLUMN updated_at TIMESTAMP NULL DEFAULT NULL
AFTER created_at;

CREATE TABLE order_refunds (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    order_id BIGINT UNSIGNED NOT NULL,
    refund_number VARCHAR(50) NOT NULL,
    refund_amount DECIMAL(12,2) NOT NULL,
    refund_method ENUM(
        'original_payment',
        'bank_transfer',
        'upi',
        'cash',
        'other'
    ) DEFAULT 'original_payment',
    refund_status ENUM(
        'pending',
        'processing',
        'refunded',
        'failed'
    ) NOT NULL DEFAULT 'pending',
    refund_reference VARCHAR(150) DEFAULT NULL,
    refund_reason TEXT DEFAULT NULL,
    remarks TEXT DEFAULT NULL,
    processed_by BIGINT UNSIGNED DEFAULT NULL,
    processed_at DATETIME DEFAULT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (id),
    UNIQUE KEY uq_refund_number (refund_number),
    KEY idx_refund_order (order_id),
    KEY idx_refund_status (refund_status),

    CONSTRAINT fk_order_refunds_order
        FOREIGN KEY (order_id)
        REFERENCES orders(id)
        ON DELETE RESTRICT
        ON UPDATE CASCADE
);
ALTER TABLE employee_profiles
MODIFY COLUMN employment_status
ENUM('active', 'inactive', 'terminated', 'deleted')
NOT NULL DEFAULT 'active';


CREATE TABLE site_settings (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,

    app_name VARCHAR(150) NOT NULL DEFAULT 'VAYVA',
    app_logo VARCHAR(500) DEFAULT NULL,
    app_description TEXT DEFAULT NULL,

    announcement_enabled TINYINT(1) NOT NULL DEFAULT 0,
    announcement_message VARCHAR(500) DEFAULT NULL,

    standard_delivery_charge DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    free_delivery_enabled TINYINT(1) NOT NULL DEFAULT 0,
    free_delivery_minimum DECIMAL(10,2) DEFAULT NULL,

    cod_charge_enabled TINYINT(1) NOT NULL DEFAULT 0,
    cod_charge DECIMAL(10,2) NOT NULL DEFAULT 0.00,

    minimum_order_amount DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    maximum_order_amount DECIMAL(10,2) DEFAULT NULL,

    allow_cod TINYINT(1) NOT NULL DEFAULT 1,
    allow_online_payment TINYINT(1) NOT NULL DEFAULT 1,

    support_phone VARCHAR(20) DEFAULT NULL,
    support_email VARCHAR(150) DEFAULT NULL,
    support_whatsapp VARCHAR(20) DEFAULT NULL,

    maintenance_mode TINYINT(1) NOT NULL DEFAULT 0,
    maintenance_message VARCHAR(500) DEFAULT NULL,

    orders_enabled TINYINT(1) NOT NULL DEFAULT 1,

    currency_code VARCHAR(10) NOT NULL DEFAULT 'INR',

    updated_by BIGINT UNSIGNED DEFAULT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (id)
);
INSERT INTO site_settings (
    app_name,
    standard_delivery_charge,
    free_delivery_enabled,
    free_delivery_minimum,
    cod_charge_enabled,
    cod_charge,
    minimum_order_amount,
    maximum_order_amount,
    allow_cod,
    allow_online_payment,
    orders_enabled,
    maintenance_mode
)
VALUES (
    'VAYVA',
    30,
    1,
    500,
    0,
    0,
    100,
    5000,
    1,
    1,
    1,
    0
);

CREATE TABLE serviceable_pincodes (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,

    pincode VARCHAR(6) NOT NULL,
    area_name VARCHAR(150) DEFAULT NULL,

    city VARCHAR(100) NOT NULL,
    state VARCHAR(100) NOT NULL DEFAULT 'Tamil Nadu',
    country VARCHAR(100) NOT NULL DEFAULT 'India',

    delivery_available TINYINT(1) NOT NULL DEFAULT 1,
    estimated_delivery_days INT NOT NULL DEFAULT 1,

    delivery_note VARCHAR(255) DEFAULT NULL,

    created_by BIGINT UNSIGNED DEFAULT NULL,
    updated_by BIGINT UNSIGNED DEFAULT NULL,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (id),

    UNIQUE KEY uq_serviceable_pincode (pincode),
    KEY idx_pincode_delivery (pincode, delivery_available)
); 


CREATE TABLE site_stores (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,

    store_name VARCHAR(200) NOT NULL,
    store_code VARCHAR(50) NOT NULL,

    contact_phone VARCHAR(20) DEFAULT NULL,
    contact_email VARCHAR(150) DEFAULT NULL,

    address_line1 VARCHAR(255) NOT NULL,
    address_line2 VARCHAR(255) DEFAULT NULL,
    landmark VARCHAR(255) DEFAULT NULL,

    city VARCHAR(100) NOT NULL,
    state VARCHAR(100) NOT NULL,
    pincode VARCHAR(6) NOT NULL,
    country VARCHAR(100) NOT NULL DEFAULT 'India',

    latitude DECIMAL(10,7) DEFAULT NULL,
    longitude DECIMAL(10,7) DEFAULT NULL,

    is_default TINYINT(1) NOT NULL DEFAULT 0,
    is_active TINYINT(1) NOT NULL DEFAULT 1,

    opening_time TIME DEFAULT NULL,
    closing_time TIME DEFAULT NULL,

    notes TEXT DEFAULT NULL,

    created_by BIGINT UNSIGNED DEFAULT NULL,
    updated_by BIGINT UNSIGNED DEFAULT NULL,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (id),

    UNIQUE KEY uq_store_code (store_code),
    KEY idx_store_active (is_active),
    KEY idx_store_pincode (pincode)
);
 
 ALTER TABLE orders
ADD COLUMN cod_charge DECIMAL(10,2) NOT NULL DEFAULT 0
AFTER delivery_charge;


CREATE TABLE batch_number_reports (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,

    batch_number VARCHAR(100) NOT NULL,
    manufacturing_number VARCHAR(100) DEFAULT NULL,

    report_title VARCHAR(255) DEFAULT NULL,

    includes_manufacturing_details TINYINT(1) NOT NULL DEFAULT 0,

    pdf_path VARCHAR(500) NOT NULL,
    pdf_original_name VARCHAR(255) NOT NULL,
    pdf_size BIGINT UNSIGNED DEFAULT NULL,
 


    status ENUM('active', 'inactive') NOT NULL DEFAULT 'active',

    created_by BIGINT UNSIGNED DEFAULT NULL,
    updated_by BIGINT UNSIGNED DEFAULT NULL,

    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (id),

    UNIQUE KEY uk_batch_number (batch_number),
    UNIQUE KEY uk_manufacturing_number (manufacturing_number),

    KEY idx_batch_status (batch_number, status),
    KEY idx_manufacturing_status (manufacturing_number, status),

    CONSTRAINT fk_batch_report_created_by
        FOREIGN KEY (created_by) REFERENCES users(id)
        ON DELETE SET NULL,

    CONSTRAINT fk_batch_report_updated_by
        FOREIGN KEY (updated_by) REFERENCES users(id)
        ON DELETE SET NULL
);
ALTER TABLE batch_number_reports
    CHANGE COLUMN pdf_path batch_report_pdf_path VARCHAR(500) NOT NULL,
    CHANGE COLUMN pdf_original_name batch_report_pdf_original_name VARCHAR(255) NOT NULL,
    CHANGE COLUMN pdf_size batch_report_pdf_size BIGINT UNSIGNED DEFAULT NULL,
    ADD COLUMN manufacturing_details_pdf_path VARCHAR(500) DEFAULT NULL AFTER batch_report_pdf_size,
    ADD COLUMN manufacturing_details_pdf_original_name VARCHAR(255) DEFAULT NULL AFTER manufacturing_details_pdf_path,
    ADD COLUMN manufacturing_details_pdf_size BIGINT UNSIGNED DEFAULT NULL AFTER manufacturing_details_pdf_original_name;

    