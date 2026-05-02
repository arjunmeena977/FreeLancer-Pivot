-- Add core tables needed by freelancer tables

-- ============================
-- PROJECTS TABLE
-- ============================
CREATE TABLE IF NOT EXISTS projects (
    project_id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    client_id uuid REFERENCES accounts(user_id) ON DELETE CASCADE,
    freelancer_id uuid REFERENCES accounts(user_id) ON DELETE SET NULL,
    title VARCHAR(500) NOT NULL,
    description TEXT NOT NULL,
    budget_min DECIMAL(10, 2),
    budget_max DECIMAL(10, 2),
    fixed_budget DECIMAL(10, 2),
    budget_type VARCHAR(50) CHECK (budget_type IN ('fixed', 'hourly', 'range')),
    category VARCHAR(100),
    subcategory VARCHAR(100),
    skills_required TEXT[],
    experience_level VARCHAR(50) CHECK (experience_level IN ('beginner', 'intermediate', 'expert', 'any')),
    project_duration VARCHAR(100),
    deadline TIMESTAMP,
    status VARCHAR(50) CHECK (status IN ('open', 'in_progress', 'completed', 'cancelled', 'disputed', 'closed')) DEFAULT 'open',
    attachments TEXT[],
    total_bids INTEGER DEFAULT 0,
    hired_at TIMESTAMP,
    completed_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================
-- BIDS TABLE
-- ============================
CREATE TABLE IF NOT EXISTS bids (
    bid_id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id uuid REFERENCES projects(project_id) ON DELETE CASCADE,
    freelancer_id uuid REFERENCES accounts(user_id) ON DELETE CASCADE,
    amount DECIMAL(10, 2) NOT NULL,
    proposal TEXT NOT NULL,
    delivery_time INTEGER,
    status VARCHAR(50) CHECK (status IN ('pending', 'accepted', 'rejected', 'withdrawn')) DEFAULT 'pending',
    cover_letter TEXT,
    attachments TEXT[],
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(project_id, freelancer_id)
);

-- ============================
-- MILESTONES TABLE
-- ============================
CREATE TABLE IF NOT EXISTS milestones (
    milestone_id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id uuid REFERENCES projects(project_id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    amount DECIMAL(10, 2) NOT NULL,
    due_date TIMESTAMP,
    status VARCHAR(50) CHECK (status IN ('pending', 'in_progress', 'completed', 'approved', 'disputed')) DEFAULT 'pending',
    completion_date TIMESTAMP,
    approval_date TIMESTAMP,
    order_index INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================
-- SKILL ASSESSMENTS TABLE
-- ============================
CREATE TABLE IF NOT EXISTS skill_assessments (
    assessment_id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    skill_name VARCHAR(100) NOT NULL,
    description TEXT,
    duration_minutes INTEGER,
    total_questions INTEGER,
    passing_score INTEGER,
    difficulty_level VARCHAR(50) CHECK (difficulty_level IN ('beginner', 'intermediate', 'advanced', 'expert')),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================
-- CONVERSATIONS TABLE
-- ============================
CREATE TABLE IF NOT EXISTS conversations (
    conversation_id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id uuid REFERENCES projects(project_id) ON DELETE SET NULL,
    participant_1 uuid REFERENCES accounts(user_id) ON DELETE CASCADE,
    participant_2 uuid REFERENCES accounts(user_id) ON DELETE CASCADE,
    last_message TEXT,
    last_message_at TIMESTAMP,
    unread_count_p1 INTEGER DEFAULT 0,
    unread_count_p2 INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(project_id, participant_1, participant_2)
);

-- ============================
-- MESSAGES TABLE
-- ============================
CREATE TABLE IF NOT EXISTS messages (
    message_id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    conversation_id uuid REFERENCES conversations(conversation_id) ON DELETE CASCADE,
    sender_id uuid REFERENCES accounts(user_id) ON DELETE CASCADE,
    message_text TEXT,
    attachments TEXT[],
    is_read BOOLEAN DEFAULT FALSE,
    read_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================
-- REVIEWS TABLE
-- ============================
CREATE TABLE IF NOT EXISTS reviews (
    review_id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id uuid REFERENCES projects(project_id) ON DELETE CASCADE,
    reviewer_id uuid REFERENCES accounts(user_id) ON DELETE CASCADE,
    reviewee_id uuid REFERENCES accounts(user_id) ON DELETE CASCADE,
    rating INTEGER CHECK (rating >= 1 AND rating <= 5) NOT NULL,
    review_text TEXT,
    communication_rating INTEGER CHECK (communication_rating >= 1 AND communication_rating <= 5),
    quality_rating INTEGER CHECK (quality_rating >= 1 AND quality_rating <= 5),
    professionalism_rating INTEGER CHECK (professionalism_rating >= 1 AND professionalism_rating <= 5),
    would_recommend BOOLEAN,
    is_public BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(project_id, reviewer_id, reviewee_id)
);

-- ============================
-- ASSESSMENT ATTEMPTS TABLE
-- ============================
CREATE TABLE IF NOT EXISTS assessment_attempts (
    attempt_id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    assessment_id uuid REFERENCES skill_assessments(assessment_id) ON DELETE CASCADE,
    freelancer_id uuid REFERENCES accounts(user_id) ON DELETE CASCADE,
    score INTEGER,
    percentage DECIMAL(5, 2),
    status VARCHAR(50) CHECK (status IN ('in_progress', 'completed', 'passed', 'failed')) DEFAULT 'in_progress',
    answers JSONB,
    started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP,
    certificate_url VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================
-- INDEXES FOR PERFORMANCE
-- ============================
CREATE INDEX IF NOT EXISTS idx_projects_status ON projects(status);
CREATE INDEX IF NOT EXISTS idx_projects_client_id ON projects(client_id);
CREATE INDEX IF NOT EXISTS idx_projects_freelancer_id ON projects(freelancer_id);
CREATE INDEX IF NOT EXISTS idx_projects_category ON projects(category);
CREATE INDEX IF NOT EXISTS idx_projects_created_at ON projects(created_at);
CREATE INDEX IF NOT EXISTS idx_assessment_attempts_freelancer_id ON assessment_attempts(freelancer_id);

CREATE INDEX IF NOT EXISTS idx_bids_project_id ON bids(project_id);
CREATE INDEX IF NOT EXISTS idx_bids_freelancer_id ON bids(freelancer_id);
CREATE INDEX IF NOT EXISTS idx_bids_status ON bids(status);

CREATE INDEX IF NOT EXISTS idx_milestones_project_id ON milestones(project_id);

CREATE INDEX IF NOT EXISTS idx_assessment_attempts_assessment_id ON assessment_attempts(assessment_id);

CREATE INDEX IF NOT EXISTS idx_messages_conversation_id ON messages(conversation_id);
CREATE INDEX IF NOT EXISTS idx_messages_sender_id ON messages(sender_id);
CREATE INDEX IF NOT EXISTS idx_conversations_participant_1 ON conversations(participant_1);
CREATE INDEX IF NOT EXISTS idx_conversations_participant_2 ON conversations(participant_2);

CREATE INDEX IF NOT EXISTS idx_reviews_reviewee_id ON reviews(reviewee_id);
CREATE INDEX IF NOT EXISTS idx_reviews_project_id ON reviews(project_id);
