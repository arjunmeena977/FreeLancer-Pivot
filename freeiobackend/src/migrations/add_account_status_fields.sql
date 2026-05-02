-- Migration: Add account_status and ban-related fields to accounts table
-- Date: 2026-03-11
-- Description: Add fields for user account status, ban tracking, and admin actions

-- Add account_status column
ALTER TABLE accounts 
ADD COLUMN IF NOT EXISTS account_status VARCHAR(50) 
CHECK (account_status IN ('active', 'banned', 'suspended', 'inactive')) 
DEFAULT 'active';

-- Add ban-related columns
ALTER TABLE accounts 
ADD COLUMN IF NOT EXISTS banned_reason TEXT;

ALTER TABLE accounts 
ADD COLUMN IF NOT EXISTS banned_by uuid REFERENCES accounts(user_id);

ALTER TABLE accounts 
ADD COLUMN IF NOT EXISTS banned_at TIMESTAMP;

ALTER TABLE accounts 
ADD COLUMN IF NOT EXISTS unbanned_by uuid REFERENCES accounts(user_id);

ALTER TABLE accounts 
ADD COLUMN IF NOT EXISTS unbanned_at TIMESTAMP;

-- Add admin notes and verified by columns to KYC table
ALTER TABLE kyc_verifications 
ADD COLUMN IF NOT EXISTS admin_notes TEXT;

ALTER TABLE kyc_verifications 
ADD COLUMN IF NOT EXISTS verified_by uuid REFERENCES accounts(user_id);

ALTER TABLE kyc_verifications 
ADD COLUMN IF NOT EXISTS verified_at TIMESTAMP;

-- Create index for better query performance
CREATE INDEX IF NOT EXISTS idx_accounts_status ON accounts(account_status);
CREATE INDEX IF NOT EXISTS idx_accounts_user_type ON accounts(user_type);
CREATE INDEX IF NOT EXISTS idx_kyc_status ON kyc_verifications(status);

-- Update existing records to have 'active' status
UPDATE accounts SET account_status = 'active' WHERE account_status IS NULL;
