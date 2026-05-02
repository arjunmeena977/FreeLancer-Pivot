-- CREATE DATABASE freelancer;

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE accounts (
    user_id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_name VARCHAR(255) NOT NULL,
    user_email VARCHAR(255) UNIQUE NOT NULL,
    user_password VARCHAR(255) NOT NULL,
    first_name VARCHAR(255),
    last_name VARCHAR(255),
    agree_terms BOOLEAN DEFAULT FALSE,
    user_type VARCHAR(100) NOT NULL CHECK (user_type IN ('client', 'freelancer', 'admin', 'subadmin')),
    admin_role VARCHAR(100) CHECK (admin_role IN ('super_admin', 'finance_admin', 'support_admin', 'marketing_admin', 'content_admin')),
    is_age_confirmed BOOLEAN DEFAULT FALSE,
    created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE session_tokens (
    session_id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id uuid REFERENCES accounts(user_id) ON DELETE CASCADE,
    access_token VARCHAR(512) NOT NULL,
    refresh_token VARCHAR(512) NOT NULL,
    created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE user_profile_images (
    user_id uuid PRIMARY KEY REFERENCES accounts(user_id) ON DELETE CASCADE,
    profile_picture VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================
-- FREELANCER PROFILE EXTENSION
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
    response_time INTEGER, -- in minutes
    profile_completion_percentage INTEGER DEFAULT 0,
    rating DECIMAL(3, 2) DEFAULT 0,
    total_reviews INTEGER DEFAULT 0,
    profile_views INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================
-- PROJECTS TABLE
-- ============================
CREATE TABLE projects (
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
    skills_required TEXT[], -- Array of skills
    experience_level VARCHAR(50) CHECK (experience_level IN ('beginner', 'intermediate', 'expert', 'any')),
    project_duration VARCHAR(100),
    deadline TIMESTAMP,
    status VARCHAR(50) CHECK (status IN ('open', 'in_progress', 'completed', 'cancelled', 'disputed', 'closed')) DEFAULT 'open',
    attachments TEXT[], -- Array of file URLs
    total_bids INTEGER DEFAULT 0,
    hired_at TIMESTAMP,
    completed_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================
-- BIDS TABLE
-- ============================
CREATE TABLE bids (
    bid_id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id uuid REFERENCES projects(project_id) ON DELETE CASCADE,
    freelancer_id uuid REFERENCES accounts(user_id) ON DELETE CASCADE,
    amount DECIMAL(10, 2) NOT NULL,
    proposal TEXT NOT NULL,
    delivery_time INTEGER, -- in days
    status VARCHAR(50) CHECK (status IN ('pending', 'accepted', 'rejected', 'withdrawn')) DEFAULT 'pending',
    cover_letter TEXT,
    attachments TEXT[], -- Array of file URLs
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(project_id, freelancer_id)
);

-- ============================
-- MILESTONES TABLE
-- ============================
CREATE TABLE milestones (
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
-- PORTFOLIO TABLE
-- ============================
CREATE TABLE portfolios (
    portfolio_id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    freelancer_id uuid REFERENCES accounts(user_id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    images TEXT[], -- Array of image URLs
    project_link VARCHAR(500),
    skills_used TEXT[], -- Array of skills
    completion_date DATE,
    is_featured BOOLEAN DEFAULT FALSE,
    views INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================
-- SKILLS TABLE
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
-- LANGUAGES TABLE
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
-- WALLET TABLE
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
    payment_details JSONB, -- Store payment method specific details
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
    features JSONB, -- Store plan features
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
-- SKILL ASSESSMENTS TABLE
-- ============================
CREATE TABLE skill_assessments (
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

CREATE TABLE assessment_attempts (
    attempt_id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    assessment_id uuid REFERENCES skill_assessments(assessment_id) ON DELETE CASCADE,
    freelancer_id uuid REFERENCES accounts(user_id) ON DELETE CASCADE,
    score INTEGER,
    percentage DECIMAL(5, 2),
    status VARCHAR(50) CHECK (status IN ('in_progress', 'completed', 'passed', 'failed')) DEFAULT 'in_progress',
    answers JSONB, -- Store questions and answers
    started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP,
    certificate_url VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================
-- KYC VERIFICATION TABLE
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
    evidence_files TEXT[], -- Array of file URLs
    status VARCHAR(50) CHECK (status IN ('open', 'under_review', 'resolved', 'closed')) DEFAULT 'open',
    resolution TEXT,
    resolved_in_favor_of uuid REFERENCES accounts(user_id) ON DELETE SET NULL,
    amount_disputed DECIMAL(10, 2),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    resolved_at TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================
-- MESSAGES TABLE
-- ============================
CREATE TABLE conversations (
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

CREATE TABLE messages (
    message_id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    conversation_id uuid REFERENCES conversations(conversation_id) ON DELETE CASCADE,
    sender_id uuid REFERENCES accounts(user_id) ON DELETE CASCADE,
    message_text TEXT,
    attachments TEXT[], -- Array of file URLs
    is_read BOOLEAN DEFAULT FALSE,
    read_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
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
-- REVIEWS AND RATINGS TABLE
-- ============================
CREATE TABLE reviews (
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
-- ANALYTICS TRACKING TABLE
-- ============================
CREATE TABLE analytics_events (
    event_id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    freelancer_id uuid REFERENCES accounts(user_id) ON DELETE CASCADE,
    event_type VARCHAR(100) NOT NULL,
    event_data JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================
-- MARKETING CAMPAIGNS
-- ============================
CREATE TABLE marketing_campaigns (
    campaign_id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    subject VARCHAR(255) NOT NULL,
    recipients INTEGER DEFAULT 0,
    open_rate DECIMAL(5, 2),
    click_rate DECIMAL(5, 2),
    status VARCHAR(50) DEFAULT 'Draft',
    send_time VARCHAR(100),
    created_by uuid REFERENCES accounts(user_id) ON DELETE SET NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================
-- MARKETING NEWSLETTERS
-- ============================
CREATE TABLE marketing_newsletters (
    newsletter_id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(255) NOT NULL,
    subject VARCHAR(255) NOT NULL,
    audience VARCHAR(255) NOT NULL,
    send_time VARCHAR(100),
    open_rate DECIMAL(5, 2),
    click_rate DECIMAL(5, 2),
    status VARCHAR(50) DEFAULT 'Draft',
    created_by uuid REFERENCES accounts(user_id) ON DELETE SET NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================
-- MARKETING BANNERS
-- ============================
CREATE TABLE marketing_banners (
    banner_id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(255) NOT NULL,
    placement VARCHAR(255) NOT NULL,
    image_url VARCHAR(500) NOT NULL,
    impressions INTEGER DEFAULT 0,
    clicks INTEGER DEFAULT 0,
    status VARCHAR(50) DEFAULT 'Draft',
    duration VARCHAR(100),
    created_by uuid REFERENCES accounts(user_id) ON DELETE SET NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================
-- CONTENT BLOG POSTS
-- ============================
CREATE TABLE content_blog_posts (
    post_id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(500) NOT NULL,
    author VARCHAR(255) NOT NULL,
    category VARCHAR(255) NOT NULL,
    status VARCHAR(50) DEFAULT 'Draft',
    published_label VARCHAR(100),
    views INTEGER DEFAULT 0,
    created_by uuid REFERENCES accounts(user_id) ON DELETE SET NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================
-- SUPPORT TICKETS
-- ============================
CREATE TABLE support_tickets (
    ticket_id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id uuid REFERENCES accounts(user_id) ON DELETE SET NULL,
    subject VARCHAR(255) NOT NULL,
    details TEXT,
    priority VARCHAR(20) CHECK (priority IN ('low', 'medium', 'high')) DEFAULT 'medium',
    status VARCHAR(30) CHECK (status IN ('open', 'in_progress', 'resolved', 'closed')) DEFAULT 'open',
    assigned_to uuid REFERENCES accounts(user_id) ON DELETE SET NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================
-- SUPPORT TICKET MESSAGES
-- ============================
CREATE TABLE support_ticket_messages (
    message_id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    ticket_id uuid REFERENCES support_tickets(ticket_id) ON DELETE CASCADE,
    sender_id uuid REFERENCES accounts(user_id) ON DELETE SET NULL,
    message_text TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================
-- SUPPORT USER REPORTS
-- ============================
CREATE TABLE support_user_reports (
    report_id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    reported_user_id uuid REFERENCES accounts(user_id) ON DELETE SET NULL,
    reported_by uuid REFERENCES accounts(user_id) ON DELETE SET NULL,
    reason VARCHAR(255) NOT NULL,
    description TEXT,
    status VARCHAR(30) CHECK (status IN ('new', 'under_review', 'resolved')) DEFAULT 'new',
    action_taken VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================
-- CONTENT FAQS
-- ============================
CREATE TABLE content_faqs (
    faq_id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    question TEXT NOT NULL,
    answer TEXT NOT NULL,
    created_by uuid REFERENCES accounts(user_id) ON DELETE SET NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================
-- CONTENT CMS PAGES
-- ============================
CREATE TABLE content_cms_pages (
    page_id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) UNIQUE NOT NULL,
    status VARCHAR(30) DEFAULT 'Published',
    content TEXT,
    created_by uuid REFERENCES accounts(user_id) ON DELETE SET NULL,
    updated_by uuid REFERENCES accounts(user_id) ON DELETE SET NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================
-- CONTENT CATEGORIES
-- ============================
CREATE TABLE content_categories (
    category_id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) UNIQUE NOT NULL,
    description TEXT,
    status VARCHAR(30) DEFAULT 'active',
    created_by uuid REFERENCES accounts(user_id) ON DELETE SET NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================
-- INDEXES FOR PERFORMANCE
-- ============================
CREATE INDEX idx_projects_status ON projects(status);
CREATE INDEX idx_projects_client_id ON projects(client_id);
CREATE INDEX idx_projects_freelancer_id ON projects(freelancer_id);
CREATE INDEX idx_projects_category ON projects(category);
CREATE INDEX idx_projects_created_at ON projects(created_at);

CREATE INDEX idx_bids_project_id ON bids(project_id);
CREATE INDEX idx_bids_freelancer_id ON bids(freelancer_id);
CREATE INDEX idx_bids_status ON bids(status);

CREATE INDEX idx_milestones_project_id ON milestones(project_id);
CREATE INDEX idx_portfolios_freelancer_id ON portfolios(freelancer_id);
CREATE INDEX idx_skills_freelancer_id ON freelancer_skills(freelancer_id);
CREATE INDEX idx_certifications_freelancer_id ON certifications(freelancer_id);
CREATE INDEX idx_languages_freelancer_id ON freelancer_languages(freelancer_id);

CREATE INDEX idx_transactions_wallet_id ON transactions(wallet_id);
CREATE INDEX idx_transactions_created_at ON transactions(created_at);
CREATE INDEX idx_withdrawals_freelancer_id ON withdrawals(freelancer_id);
CREATE INDEX idx_withdrawals_status ON withdrawals(status);

CREATE INDEX idx_subscriptions_freelancer_id ON subscriptions(freelancer_id);
CREATE INDEX idx_subscriptions_status ON subscriptions(status);

CREATE INDEX idx_assessment_attempts_freelancer_id ON assessment_attempts(freelancer_id);
CREATE INDEX idx_assessment_attempts_assessment_id ON assessment_attempts(assessment_id);

CREATE INDEX idx_disputes_project_id ON disputes(project_id);
CREATE INDEX idx_disputes_freelancer_id ON disputes(freelancer_id);
CREATE INDEX idx_disputes_status ON disputes(status);

CREATE INDEX idx_messages_conversation_id ON messages(conversation_id);
CREATE INDEX idx_messages_sender_id ON messages(sender_id);
CREATE INDEX idx_conversations_participant_1 ON conversations(participant_1);
CREATE INDEX idx_conversations_participant_2 ON conversations(participant_2);

CREATE INDEX idx_reviews_reviewee_id ON reviews(reviewee_id);
CREATE INDEX idx_reviews_project_id ON reviews(project_id);

CREATE INDEX idx_analytics_freelancer_id ON analytics_events(freelancer_id);
CREATE INDEX idx_analytics_event_type ON analytics_events(event_type);
CREATE INDEX idx_analytics_created_at ON analytics_events(created_at);

CREATE INDEX idx_marketing_campaigns_status ON marketing_campaigns(status);
CREATE INDEX idx_marketing_campaigns_created_by ON marketing_campaigns(created_by);
CREATE INDEX idx_marketing_newsletters_status ON marketing_newsletters(status);
CREATE INDEX idx_marketing_newsletters_created_by ON marketing_newsletters(created_by);
CREATE INDEX idx_marketing_banners_status ON marketing_banners(status);
CREATE INDEX idx_marketing_banners_created_by ON marketing_banners(created_by);
CREATE INDEX idx_content_blog_posts_status ON content_blog_posts(status);
CREATE INDEX idx_content_blog_posts_created_by ON content_blog_posts(created_by);
CREATE INDEX idx_support_tickets_status ON support_tickets(status);
CREATE INDEX idx_support_tickets_user_id ON support_tickets(user_id);
CREATE INDEX idx_support_user_reports_status ON support_user_reports(status);
CREATE INDEX idx_support_user_reports_reported_user ON support_user_reports(reported_user_id);
CREATE INDEX idx_content_faqs_created_at ON content_faqs(created_at);
CREATE INDEX idx_content_cms_pages_slug ON content_cms_pages(slug);
CREATE INDEX idx_content_categories_status ON content_categories(status);
