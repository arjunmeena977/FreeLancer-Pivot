-- ====================================================
-- Migration: 009_subscription_membership_plans.sql
-- Description: Introduce the 5-tier subscription plan
--   system (Free, Starter, Pro, Elite, Unlimited)
-- ====================================================

-- 1. Create the subscription_plans lookup/config table
CREATE TABLE IF NOT EXISTS subscription_plans (
    plan_id       SERIAL PRIMARY KEY,
    plan_type     VARCHAR(50)  NOT NULL UNIQUE,
    plan_name     VARCHAR(100) NOT NULL,
    monthly_bids  INTEGER      NOT NULL,
    price_usd     DECIMAL(10, 2) NOT NULL,
    benefits      TEXT         NOT NULL,
    is_active     BOOLEAN      DEFAULT TRUE,
    created_at    TIMESTAMP    DEFAULT CURRENT_TIMESTAMP
);

-- 2. Seed the five plans
INSERT INTO subscription_plans (plan_type, plan_name, monthly_bids, price_usd, benefits)
VALUES
  ('free',      'Free',      10,   0.00, 'Basic account access'),
  ('starter',   'Starter',  100,  10.00, 'Priority listing'),
  ('pro',       'Pro',      500,  25.00, 'Featured bids + quick support'),
  ('elite',     'Elite',   1000,  50.00, 'Highlight profile in search'),
  ('unlimited', 'Unlimited',5000, 100.00,'Top-tier ranking + exclusive badge')
ON CONFLICT (plan_type) DO UPDATE
  SET plan_name    = EXCLUDED.plan_name,
      monthly_bids = EXCLUDED.monthly_bids,
      price_usd    = EXCLUDED.price_usd,
      benefits     = EXCLUDED.benefits;

-- 3. Widen the plan_type check constraint on subscriptions to include all new tiers
ALTER TABLE subscriptions
  DROP CONSTRAINT IF EXISTS subscriptions_plan_type_check;

ALTER TABLE subscriptions
  ADD CONSTRAINT subscriptions_plan_type_check
    CHECK (plan_type IN ('free', 'starter', 'pro', 'elite', 'unlimited'));

-- 4. Add a helper column to track the billing reset date (bids reset monthly)
ALTER TABLE subscriptions
  ADD COLUMN IF NOT EXISTS credits_reset_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP;
