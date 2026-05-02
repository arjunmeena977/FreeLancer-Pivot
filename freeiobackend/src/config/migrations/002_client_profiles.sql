-- Tables for Client Onboarding (Company Details)

-- ============================
-- CLIENT PROFILES TABLE
-- ============================
CREATE TABLE IF NOT EXISTS client_profiles (
    profile_id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    client_id uuid UNIQUE REFERENCES accounts(user_id) ON DELETE CASCADE,
    company_name VARCHAR(255),
    company_website VARCHAR(255),
    company_logo VARCHAR(500),
    industry VARCHAR(100),
    company_size VARCHAR(50),
    description TEXT,
    location VARCHAR(255),
    founded_year INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Index for performance
CREATE INDEX IF NOT EXISTS idx_client_profiles_client_id ON client_profiles(client_id);
