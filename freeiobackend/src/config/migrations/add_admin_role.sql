-- Migration: Add admin_role column to accounts table
-- Date: 2025-01-15
-- Description: Adds admin_role field to support different admin types

-- Add admin_role column to accounts table
ALTER TABLE accounts 
ADD COLUMN IF NOT EXISTS admin_role VARCHAR(100) 
CHECK (admin_role IN ('super_admin', 'finance_admin', 'support_admin', 'marketing_admin', 'content_admin'));

-- Add comment for documentation
COMMENT ON COLUMN accounts.admin_role IS 'Admin role type: super_admin, finance_admin, support_admin, marketing_admin, content_admin. Only applicable when user_type is admin or subadmin';

-- Optional: Create some sample admin users for testing
-- Uncomment below lines to create test admin accounts
/*
-- Note: Password is 'admin123' hashed with bcrypt (10 rounds)
-- You should change these passwords immediately after creation

INSERT INTO accounts (user_name, user_email, user_password, first_name, last_name, agree_terms, user_type, admin_role, is_age_confirmed)
VALUES 
  ('superadmin', 'superadmin@freeio.com', '$2b$10$rBV2KXhciYZ7Yl5f0qN4zOKGZvQZXJxYQx5xqXoN5L5ZxJ5Z5Z5Z5', 'Super', 'Admin', true, 'admin', 'super_admin', true),
  ('financeadmin', 'financeadmin@freeio.com', '$2b$10$rBV2KXhciYZ7Yl5f0qN4zOKGZvQZXJxYQx5xqXoN5L5ZxJ5Z5Z5Z5', 'Finance', 'Admin', true, 'admin', 'finance_admin', true),
  ('supportadmin', 'supportadmin@freeio.com', '$2b$10$rBV2KXhciYZ7Yl5f0qN4zOKGZvQZXJxYQx5xqXoN5L5ZxJ5Z5Z5Z5', 'Support', 'Admin', true, 'admin', 'support_admin', true),
  ('marketingadmin', 'marketingadmin@freeio.com', '$2b$10$rBV2KXhciYZ7Yl5f0qN4zOKGZvQZXJxYQx5xqXoN5L5ZxJ5Z5Z5Z5', 'Marketing', 'Admin', true, 'admin', 'marketing_admin', true),
  ('contentadmin', 'contentadmin@freeio.com', '$2b$10$rBV2KXhciYZ7Yl5f0qN4zOKGZvQZXJxYQx5xqXoN5L5ZxJ5Z5Z5Z5', 'Content', 'Admin', true, 'admin', 'content_admin', true)
ON CONFLICT (user_email) DO NOTHING;
*/

-- Verify the migration
SELECT column_name, data_type, character_maximum_length, column_default, is_nullable
FROM information_schema.columns
WHERE table_name = 'accounts' AND column_name = 'admin_role';

COMMIT;
