-- ============================
-- Add profile_picture to accounts table
-- ============================
ALTER TABLE accounts
ADD COLUMN IF NOT EXISTS profile_picture VARCHAR(500);

-- Note: user_profile_images table can be dropped after this is applied if desired.
-- DROP TABLE IF EXISTS user_profile_images;
