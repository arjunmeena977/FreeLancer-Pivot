/* eslint-disable camelcase */

exports.shorthands = undefined;

exports.up = pgm => {
    pgm.sql(`
    -- Enable uuid extension
    CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

    -- SOCIAL PROFILES TABLE
    CREATE TABLE IF NOT EXISTS social_profiles (
        social_id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
        user_id uuid REFERENCES accounts(user_id) ON DELETE CASCADE,
        platform VARCHAR(50) CHECK (platform IN ('linkedin', 'facebook', 'twitter', 'github', 'instagram')) NOT NULL,
        profile_url VARCHAR(500),
        profile_id VARCHAR(255),
        connected_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        is_verified BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(user_id, platform)
    );

    -- DATE OF BIRTH TABLE
    CREATE TABLE IF NOT EXISTS user_dob (
        dob_id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
        user_id uuid UNIQUE REFERENCES accounts(user_id) ON DELETE CASCADE,
        date_of_birth DATE NOT NULL,
        age INTEGER,
        is_age_verified BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    -- EMAIL VERIFICATIONS TABLE
    CREATE TABLE IF NOT EXISTS email_verifications (
        verification_id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
        user_id uuid REFERENCES accounts(user_id) ON DELETE CASCADE,
        email VARCHAR(255) NOT NULL,
        verification_code VARCHAR(6) NOT NULL,
        is_verified BOOLEAN DEFAULT FALSE,
        verified_at TIMESTAMP,
        expires_at TIMESTAMP NOT NULL,
        attempts INTEGER DEFAULT 0,
        last_attempt_at TIMESTAMP,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    -- PAYMENT METHODS TABLE
    CREATE TABLE IF NOT EXISTS payment_methods (
        payment_method_id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
        user_id uuid REFERENCES accounts(user_id) ON DELETE CASCADE,
        method_type VARCHAR(50) CHECK (method_type IN ('paypal', 'stripe', 'razorpay', 'bank_transfer', 'wise', 'payoneer')) NOT NULL,
        account_details JSONB,
        is_primary BOOLEAN DEFAULT FALSE,
        is_verified BOOLEAN DEFAULT FALSE,
        verified_at TIMESTAMP,
        status VARCHAR(50) CHECK (status IN ('pending', 'verified', 'failed', 'expired')) DEFAULT 'pending',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    -- WORK EXPERIENCE TABLE
    CREATE TABLE IF NOT EXISTS work_experience (
        experience_id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
        freelancer_id uuid REFERENCES accounts(user_id) ON DELETE CASCADE,
        company_name VARCHAR(255) NOT NULL,
        job_title VARCHAR(255) NOT NULL,
        location VARCHAR(255),
        start_date DATE NOT NULL,
        end_date DATE,
        is_current BOOLEAN DEFAULT FALSE,
        description TEXT,
        skills_used TEXT[],
        achievements TEXT[],
        order_index INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    -- PROFESSIONAL REFERENCES TABLE
    CREATE TABLE IF NOT EXISTS professional_references (
        reference_id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
        freelancer_id uuid REFERENCES accounts(user_id) ON DELETE CASCADE,
        reference_email VARCHAR(255) NOT NULL,
        reference_name VARCHAR(255),
        reference_company VARCHAR(255),
        reference_position VARCHAR(255),
        personal_message TEXT,
        status VARCHAR(50) CHECK (status IN ('pending', 'sent', 'responded', 'expired')) DEFAULT 'pending',
        invitation_sent_at TIMESTAMP,
        response_received_at TIMESTAMP,
        reference_text TEXT,
        rating INTEGER CHECK (rating >= 1 AND rating <= 5),
        verification_code VARCHAR(50),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    -- ONBOARDING PROGRESS TABLE
    CREATE TABLE IF NOT EXISTS onboarding_progress (
        progress_id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
        user_id uuid UNIQUE REFERENCES accounts(user_id) ON DELETE CASCADE,
        current_step INTEGER DEFAULT 1,
        total_steps INTEGER DEFAULT 13,
        completed_steps JSONB DEFAULT '[]'::jsonb,
        skills_added BOOLEAN DEFAULT FALSE,
        social_connected BOOLEAN DEFAULT FALSE,
        profile_photo_added BOOLEAN DEFAULT FALSE,
        profile_details_added BOOLEAN DEFAULT FALSE,
        languages_added BOOLEAN DEFAULT FALSE,
        dob_added BOOLEAN DEFAULT FALSE,
        email_verified BOOLEAN DEFAULT FALSE,
        payment_method_added BOOLEAN DEFAULT FALSE,
        membership_selected BOOLEAN DEFAULT FALSE,
        experience_added BOOLEAN DEFAULT FALSE,
        references_requested BOOLEAN DEFAULT FALSE,
        onboarding_completed BOOLEAN DEFAULT FALSE,
        completed_at TIMESTAMP,
        started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        last_activity_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    -- INDEXES (with IF NOT EXISTS)
    CREATE INDEX IF NOT EXISTS idx_social_profiles_user_id ON social_profiles(user_id);
    CREATE INDEX IF NOT EXISTS idx_user_dob_user_id ON user_dob(user_id);
    CREATE INDEX IF NOT EXISTS idx_email_verifications_user_id ON email_verifications(user_id);
    CREATE INDEX IF NOT EXISTS idx_email_verifications_code ON email_verifications(verification_code);
    CREATE INDEX IF NOT EXISTS idx_payment_methods_user_id ON payment_methods(user_id);
    CREATE INDEX IF NOT EXISTS idx_work_experience_freelancer_id ON work_experience(freelancer_id);
    CREATE INDEX IF NOT EXISTS idx_professional_references_freelancer_id ON professional_references(freelancer_id);
    CREATE INDEX IF NOT EXISTS idx_onboarding_progress_user_id ON onboarding_progress(user_id);
  `);
};

exports.down = pgm => {
    pgm.sql(`
    DROP TABLE IF EXISTS onboarding_progress CASCADE;
    DROP TABLE IF EXISTS professional_references CASCADE;
    DROP TABLE IF EXISTS work_experience CASCADE;
    DROP TABLE IF EXISTS payment_methods CASCADE;
    DROP TABLE IF EXISTS email_verifications CASCADE;
    DROP TABLE IF EXISTS user_dob CASCADE;
    DROP TABLE IF EXISTS social_profiles CASCADE;
  `);
};
