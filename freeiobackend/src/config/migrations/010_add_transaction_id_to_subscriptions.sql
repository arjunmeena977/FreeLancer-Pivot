-- Add transaction_id field to subscriptions table for tracking Stripe payments
-- This migration adds the transaction_id column to store Stripe session IDs or payment intent IDs

ALTER TABLE subscriptions 
  ADD COLUMN IF NOT EXISTS transaction_id VARCHAR(255);

-- Add index for faster lookups by transaction_id
CREATE INDEX IF NOT EXISTS idx_subscriptions_transaction_id ON subscriptions(transaction_id);

-- Add comment for clarity
COMMENT ON COLUMN subscriptions.transaction_id IS 'Stripe checkout session ID or payment intent ID';
