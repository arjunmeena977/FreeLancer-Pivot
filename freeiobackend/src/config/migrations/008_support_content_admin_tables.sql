-- Support + Content admin tables
CREATE TABLE IF NOT EXISTS support_tickets (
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

CREATE TABLE IF NOT EXISTS support_ticket_messages (
    message_id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    ticket_id uuid REFERENCES support_tickets(ticket_id) ON DELETE CASCADE,
    sender_id uuid REFERENCES accounts(user_id) ON DELETE SET NULL,
    message_text TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS support_user_reports (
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

CREATE TABLE IF NOT EXISTS content_faqs (
    faq_id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    question TEXT NOT NULL,
    answer TEXT NOT NULL,
    created_by uuid REFERENCES accounts(user_id) ON DELETE SET NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS content_cms_pages (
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

CREATE TABLE IF NOT EXISTS content_categories (
    category_id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) UNIQUE NOT NULL,
    description TEXT,
    status VARCHAR(30) DEFAULT 'active',
    created_by uuid REFERENCES accounts(user_id) ON DELETE SET NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_support_tickets_status ON support_tickets(status);
CREATE INDEX IF NOT EXISTS idx_support_tickets_user_id ON support_tickets(user_id);
CREATE INDEX IF NOT EXISTS idx_support_user_reports_status ON support_user_reports(status);
CREATE INDEX IF NOT EXISTS idx_support_user_reports_reported_user ON support_user_reports(reported_user_id);
CREATE INDEX IF NOT EXISTS idx_content_faqs_created_at ON content_faqs(created_at);
CREATE INDEX IF NOT EXISTS idx_content_cms_pages_slug ON content_cms_pages(slug);
CREATE INDEX IF NOT EXISTS idx_content_categories_status ON content_categories(status);

-- Seed core CMS pages if missing
INSERT INTO content_cms_pages (name, slug, status, content)
SELECT 'Privacy Policy', '/privacy-policy', 'Published', '<p>This is the privacy policy.</p>'
WHERE NOT EXISTS (
    SELECT 1 FROM content_cms_pages WHERE slug = '/privacy-policy'
);

INSERT INTO content_cms_pages (name, slug, status, content)
SELECT 'Terms & Conditions', '/terms-and-conditions', 'Published', '<p>Terms and conditions text.</p>'
WHERE NOT EXISTS (
    SELECT 1 FROM content_cms_pages WHERE slug = '/terms-and-conditions'
);
