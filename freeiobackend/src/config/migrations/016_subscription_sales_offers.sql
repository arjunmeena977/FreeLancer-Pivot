-- ====================================================
-- Migration: 016_subscription_sales_offers.sql
-- Description: Create subscription sales offer campaigns table
-- ====================================================

CREATE TABLE IF NOT EXISTS subscription_sales_offers (
    offer_id      SERIAL PRIMARY KEY,
    sale_name     VARCHAR(100) NOT NULL,
    discount_percent DECIMAL(5, 2) NOT NULL,
    condition_type VARCHAR(50) NOT NULL CHECK (condition_type IN ('date', 'subscriber_count')),
    start_date    TIMESTAMP NULL,
    end_date      TIMESTAMP NULL,
    subscriber_limit INTEGER NULL,
    is_active     BOOLEAN DEFAULT TRUE,
    created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Seed initial 30% discount launch sale for the first 10,000 subscribers
INSERT INTO subscription_sales_offers (sale_name, discount_percent, condition_type, subscriber_limit)
VALUES ('Launch Promo', 30.00, 'subscriber_count', 10000)
ON CONFLICT DO NOTHING;
