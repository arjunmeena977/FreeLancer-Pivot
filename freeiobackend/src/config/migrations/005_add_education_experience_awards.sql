-- Add Education, Work Experience, and Awards tables for freelancer profiles

-- ============================
-- EDUCATION TABLE
-- ============================
CREATE TABLE IF NOT EXISTS freelancer_education (
    education_id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    freelancer_id uuid REFERENCES accounts(user_id) ON DELETE CASCADE,
    institution_name VARCHAR(255) NOT NULL,
    degree VARCHAR(255) NOT NULL,
    field_of_study VARCHAR(255),
    start_date DATE,
    end_date DATE,
    is_current BOOLEAN DEFAULT FALSE,
    grade VARCHAR(50),
    description TEXT,
    location VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================
-- WORK EXPERIENCE TABLE
-- ============================
CREATE TABLE IF NOT EXISTS freelancer_work_experience (
    experience_id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    freelancer_id uuid REFERENCES accounts(user_id) ON DELETE CASCADE,
    company_name VARCHAR(255) NOT NULL,
    position VARCHAR(255) NOT NULL,
    employment_type VARCHAR(100) CHECK (employment_type IN ('full-time', 'part-time', 'contract', 'freelance', 'internship', 'self-employed')),
    location VARCHAR(255),
    start_date DATE,
    end_date DATE,
    is_current BOOLEAN DEFAULT FALSE,
    description TEXT,
    skills_used TEXT[],
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================
-- AWARDS TABLE
-- ============================
CREATE TABLE IF NOT EXISTS freelancer_awards (
    award_id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    freelancer_id uuid REFERENCES accounts(user_id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    issuer VARCHAR(255) NOT NULL,
    date_received DATE,
    description TEXT,
    award_url VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_freelancer_education_freelancer_id ON freelancer_education(freelancer_id);
CREATE INDEX IF NOT EXISTS idx_freelancer_work_experience_freelancer_id ON freelancer_work_experience(freelancer_id);
CREATE INDEX IF NOT EXISTS idx_freelancer_awards_freelancer_id ON freelancer_awards(freelancer_id);

-- Add some comments for clarity
COMMENT ON TABLE freelancer_education IS 'Stores educational background for freelancers';
COMMENT ON TABLE freelancer_work_experience IS 'Stores work history and professional experience for freelancers';
COMMENT ON TABLE freelancer_awards IS 'Stores awards, recognitions, and achievements for freelancers';
