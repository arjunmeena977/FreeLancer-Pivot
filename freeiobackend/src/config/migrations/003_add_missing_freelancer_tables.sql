-- Add missing freelancer-related tables that have freelancer_id column

-- Drop existing tables that need to be recreated with correct schema
DROP TABLE IF EXISTS analytics_events CASCADE;
DROP TABLE IF EXISTS notification_settings CASCADE;
DROP TABLE IF EXISTS disputes CASCADE;
DROP TABLE IF EXISTS kyc_verifications CASCADE;
DROP TABLE IF EXISTS assessment_attempts CASCADE;
DROP TABLE IF EXISTS subscriptions CASCADE;
DROP TABLE IF EXISTS withdrawals CASCADE;
DROP TABLE IF EXISTS transactions CASCADE;
DROP TABLE IF EXISTS wallets CASCADE;
DROP TABLE IF EXISTS freelancer_languages CASCADE;
DROP TABLE IF EXISTS certifications CASCADE;
DROP TABLE IF EXISTS freelancer_skills CASCADE;
DROP TABLE IF EXISTS portfolios CASCADE;
DROP TABLE IF EXISTS freelancer_profiles CASCADE;

-- ============================
-- FREELANCER PROFILES TABLE
-- ============================
CREATE TABLE freelancer_profiles (
    profile_id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    freelancer_id uuid UNIQUE REFERENCES accounts(user_id) ON DELETE CASCADE,
    title VARCHAR(255),
    bio TEXT,
    hourly_rate DECIMAL(10, 2),
    availability VARCHAR(50) CHECK (availability IN ('available', 'busy', 'not_available')),
    profile_picture VARCHAR(500),
    cover_image VARCHAR(500),
    location VARCHAR(255),
    timezone VARCHAR(100),
    total_earnings DECIMAL(12, 2) DEFAULT 0,
    total_projects_completed INTEGER DEFAULT 0,
    success_rate DECIMAL(5, 2) DEFAULT 0,
    response_time INTEGER,
    profile_completion_percentage INTEGER DEFAULT 0,
    rating DECIMAL(3, 2) DEFAULT 0,
    total_reviews INTEGER DEFAULT 0,
    profile_views INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================
-- PORTFOLIO TABLE
-- ============================
CREATE TABLE portfolios (
    portfolio_id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    freelancer_id uuid REFERENCES accounts(user_id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    images TEXT[],
    project_link VARCHAR(500),
    skills_used TEXT[],
    completion_date DATE,
    is_featured BOOLEAN DEFAULT FALSE,
    views INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================
-- FREELANCER SKILLS TABLE
-- ============================
CREATE TABLE freelancer_skills (
    skill_id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    freelancer_id uuid REFERENCES accounts(user_id) ON DELETE CASCADE,
    skill_name VARCHAR(100) NOT NULL,
    proficiency_level VARCHAR(50) CHECK (proficiency_level IN ('beginner', 'intermediate', 'advanced', 'expert')),
    years_experience INTEGER,
    is_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(freelancer_id, skill_name)
);

-- ============================
-- CERTIFICATIONS TABLE
-- ============================
CREATE TABLE certifications (
    cert_id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    freelancer_id uuid REFERENCES accounts(user_id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    issuing_organization VARCHAR(255),
    issue_date DATE,
    expiry_date DATE,
    credential_id VARCHAR(255),
    credential_url VARCHAR(500),
    certificate_file VARCHAR(500),
    is_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================
-- FREELANCER LANGUAGES TABLE
-- ============================
CREATE TABLE freelancer_languages (
    lang_id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    freelancer_id uuid REFERENCES accounts(user_id) ON DELETE CASCADE,
    language_name VARCHAR(100) NOT NULL,
    proficiency_level VARCHAR(50) CHECK (proficiency_level IN ('basic', 'conversational', 'fluent', 'native')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(freelancer_id, language_name)
);

-- ============================
-- WALLETS TABLE
-- ============================
CREATE TABLE wallets (
    wallet_id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    freelancer_id uuid UNIQUE REFERENCES accounts(user_id) ON DELETE CASCADE,
    available_balance DECIMAL(12, 2) DEFAULT 0,
    pending_balance DECIMAL(12, 2) DEFAULT 0,
    held_balance DECIMAL(12, 2) DEFAULT 0,
    total_earned DECIMAL(12, 2) DEFAULT 0,
    total_withdrawn DECIMAL(12, 2) DEFAULT 0,
    currency VARCHAR(10) DEFAULT 'USD',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================
-- TRANSACTIONS TABLE
-- ============================
CREATE TABLE transactions (
    transaction_id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    wallet_id uuid REFERENCES wallets(wallet_id) ON DELETE CASCADE,
    project_id uuid REFERENCES projects(project_id) ON DELETE SET NULL,
    type VARCHAR(50) CHECK (type IN ('credit', 'debit', 'pending', 'hold', 'release', 'refund')) NOT NULL,
    amount DECIMAL(12, 2) NOT NULL,
    status VARCHAR(50) CHECK (status IN ('pending', 'completed', 'failed', 'cancelled')) DEFAULT 'pending',
    description TEXT,
    reference_id VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================
-- WITHDRAWALS TABLE
-- ============================
CREATE TABLE withdrawals (
    withdrawal_id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    freelancer_id uuid REFERENCES accounts(user_id) ON DELETE CASCADE,
    amount DECIMAL(12, 2) NOT NULL,
    payment_method VARCHAR(50) CHECK (payment_method IN ('paypal', 'stripe', 'razorpay', 'bank_transfer')),
    payment_details JSONB,
    status VARCHAR(50) CHECK (status IN ('pending', 'processing', 'completed', 'failed', 'cancelled')) DEFAULT 'pending',
    transaction_id VARCHAR(255),
    requested_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    processed_at TIMESTAMP,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================
-- SUBSCRIPTIONS TABLE
-- ============================
CREATE TABLE subscriptions (
    subscription_id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    freelancer_id uuid REFERENCES accounts(user_id) ON DELETE CASCADE,
    plan_name VARCHAR(100) NOT NULL,
    plan_type VARCHAR(50) CHECK (plan_type IN ('free', 'basic', 'professional', 'enterprise')),
    price DECIMAL(10, 2) NOT NULL,
    billing_cycle VARCHAR(50) CHECK (billing_cycle IN ('monthly', 'quarterly', 'yearly')),
    bid_credits INTEGER DEFAULT 0,
    used_bid_credits INTEGER DEFAULT 0,
    features JSONB,
    start_date TIMESTAMP NOT NULL,
    end_date TIMESTAMP NOT NULL,
    auto_renew BOOLEAN DEFAULT TRUE,
    status VARCHAR(50) CHECK (status IN ('active', 'cancelled', 'expired', 'suspended')) DEFAULT 'active',
    payment_method VARCHAR(50),
    last_payment_date TIMESTAMP,
    next_billing_date TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================
-- KYC VERIFICATIONS TABLE
-- ============================
CREATE TABLE kyc_verifications (
    kyc_id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    freelancer_id uuid UNIQUE REFERENCES accounts(user_id) ON DELETE CASCADE,
    id_type VARCHAR(50) CHECK (id_type IN ('passport', 'drivers_license', 'national_id', 'other')),
    id_number VARCHAR(100),
    id_front_image VARCHAR(500),
    id_back_image VARCHAR(500),
    selfie_image VARCHAR(500),
    video_url VARCHAR(500),
    status VARCHAR(50) CHECK (status IN ('pending', 'under_review', 'verified', 'rejected')) DEFAULT 'pending',
    verified_at TIMESTAMP,
    rejection_reason TEXT,
    submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    reviewed_by uuid REFERENCES accounts(user_id) ON DELETE SET NULL,
    reviewed_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================
-- DISPUTES TABLE
-- ============================
CREATE TABLE disputes (
    dispute_id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id uuid REFERENCES projects(project_id) ON DELETE CASCADE,
    freelancer_id uuid REFERENCES accounts(user_id) ON DELETE CASCADE,
    client_id uuid REFERENCES accounts(user_id) ON DELETE CASCADE,
    reason VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    evidence_files TEXT[],
    status VARCHAR(50) CHECK (status IN ('open', 'under_review', 'resolved', 'closed')) DEFAULT 'open',
    resolution TEXT,
    resolved_in_favor_of uuid REFERENCES accounts(user_id) ON DELETE SET NULL,
    amount_disputed DECIMAL(10, 2),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    resolved_at TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================
-- NOTIFICATION SETTINGS TABLE
-- ============================
CREATE TABLE notification_settings (
    setting_id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    freelancer_id uuid UNIQUE REFERENCES accounts(user_id) ON DELETE CASCADE,
    email_notifications BOOLEAN DEFAULT TRUE,
    sms_notifications BOOLEAN DEFAULT FALSE,
    push_notifications BOOLEAN DEFAULT TRUE,
    bid_updates BOOLEAN DEFAULT TRUE,
    message_alerts BOOLEAN DEFAULT TRUE,
    project_updates BOOLEAN DEFAULT TRUE,
    payment_notifications BOOLEAN DEFAULT TRUE,
    marketing_emails BOOLEAN DEFAULT FALSE,
    weekly_summary BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================
-- ANALYTICS EVENTS TABLE
-- ============================
CREATE TABLE analytics_events (
    event_id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    freelancer_id uuid REFERENCES accounts(user_id) ON DELETE CASCADE,
    event_type VARCHAR(100) NOT NULL,
    event_data JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_freelancer_profiles_freelancer_id ON freelancer_profiles(freelancer_id);
CREATE INDEX IF NOT EXISTS idx_portfolios_freelancer_id ON portfolios(freelancer_id);
CREATE INDEX IF NOT EXISTS idx_freelancer_skills_freelancer_id ON freelancer_skills(freelancer_id);
CREATE INDEX IF NOT EXISTS idx_certifications_freelancer_id ON certifications(freelancer_id);
CREATE INDEX IF NOT EXISTS idx_freelancer_languages_freelancer_id ON freelancer_languages(freelancer_id);
CREATE INDEX IF NOT EXISTS idx_wallets_freelancer_id ON wallets(freelancer_id);
CREATE INDEX IF NOT EXISTS idx_transactions_wallet_id ON transactions(wallet_id);
CREATE INDEX IF NOT EXISTS idx_withdrawals_freelancer_id ON withdrawals(freelancer_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_freelancer_id ON subscriptions(freelancer_id);
CREATE INDEX IF NOT EXISTS idx_kyc_verifications_freelancer_id ON kyc_verifications(freelancer_id);
CREATE INDEX IF NOT EXISTS idx_disputes_freelancer_id ON disputes(freelancer_id);
CREATE INDEX IF NOT EXISTS idx_notification_settings_freelancer_id ON notification_settings(freelancer_id);
CREATE INDEX IF NOT EXISTS idx_analytics_events_freelancer_id ON analytics_events(freelancer_id);
