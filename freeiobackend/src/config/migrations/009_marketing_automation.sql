-- ====================================================
-- Migration: 009_marketing_automation.sql
-- Description: Extend marketing admin flow with automation
--   for bulk emails, coupon campaigns, upgrade banners,
--   and OneSignal push notifications.
-- ====================================================

ALTER TABLE marketing_campaigns
    ADD COLUMN IF NOT EXISTS campaign_type VARCHAR(50) DEFAULT 'bulk_email',
    ADD COLUMN IF NOT EXISTS channel VARCHAR(50) DEFAULT 'email',
    ADD COLUMN IF NOT EXISTS audience_type VARCHAR(50) DEFAULT 'all_users',
    ADD COLUMN IF NOT EXISTS email_body TEXT,
    ADD COLUMN IF NOT EXISTS preview_text VARCHAR(255),
    ADD COLUMN IF NOT EXISTS coupon_code VARCHAR(100),
    ADD COLUMN IF NOT EXISTS coupon_discount_type VARCHAR(20),
    ADD COLUMN IF NOT EXISTS coupon_discount_value DECIMAL(10, 2),
    ADD COLUMN IF NOT EXISTS coupon_description TEXT,
    ADD COLUMN IF NOT EXISTS cta_text VARCHAR(255),
    ADD COLUMN IF NOT EXISTS cta_url VARCHAR(500),
    ADD COLUMN IF NOT EXISTS push_title VARCHAR(255),
    ADD COLUMN IF NOT EXISTS push_message TEXT,
    ADD COLUMN IF NOT EXISTS onesignal_segments JSONB DEFAULT '["Subscribed Users"]'::jsonb,
    ADD COLUMN IF NOT EXISTS sent_count INTEGER DEFAULT 0,
    ADD COLUMN IF NOT EXISTS push_success_count INTEGER DEFAULT 0,
    ADD COLUMN IF NOT EXISTS last_run_at TIMESTAMP;

ALTER TABLE marketing_banners
    ADD COLUMN IF NOT EXISTS offer_type VARCHAR(50) DEFAULT 'general_offer',
    ADD COLUMN IF NOT EXISTS target_plan VARCHAR(50),
    ADD COLUMN IF NOT EXISTS headline VARCHAR(255),
    ADD COLUMN IF NOT EXISTS subheadline TEXT,
    ADD COLUMN IF NOT EXISTS cta_text VARCHAR(255),
    ADD COLUMN IF NOT EXISTS cta_url VARCHAR(500),
    ADD COLUMN IF NOT EXISTS audience_type VARCHAR(50) DEFAULT 'all_users',
    ADD COLUMN IF NOT EXISTS background_theme VARCHAR(100) DEFAULT 'primary',
    ADD COLUMN IF NOT EXISTS starts_at TIMESTAMP,
    ADD COLUMN IF NOT EXISTS ends_at TIMESTAMP,
    ADD COLUMN IF NOT EXISTS is_upgrade_offer BOOLEAN DEFAULT FALSE;

UPDATE marketing_banners
SET headline = COALESCE(headline, title),
    cta_text = COALESCE(cta_text, 'Upgrade Now'),
    cta_url = COALESCE(cta_url, '/pricing'),
    is_upgrade_offer = COALESCE(is_upgrade_offer, FALSE)
WHERE headline IS NULL
   OR cta_text IS NULL
   OR cta_url IS NULL;

CREATE INDEX IF NOT EXISTS idx_marketing_campaigns_type ON marketing_campaigns(campaign_type);
CREATE INDEX IF NOT EXISTS idx_marketing_campaigns_channel ON marketing_campaigns(channel);
CREATE INDEX IF NOT EXISTS idx_marketing_campaigns_audience ON marketing_campaigns(audience_type);
CREATE INDEX IF NOT EXISTS idx_marketing_banners_offer_type ON marketing_banners(offer_type);
CREATE INDEX IF NOT EXISTS idx_marketing_banners_upgrade ON marketing_banners(is_upgrade_offer);
