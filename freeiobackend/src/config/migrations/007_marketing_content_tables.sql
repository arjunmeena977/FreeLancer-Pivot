-- Marketing + Content Admin Tables
CREATE TABLE IF NOT EXISTS marketing_campaigns (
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

CREATE TABLE IF NOT EXISTS marketing_newsletters (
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

CREATE TABLE IF NOT EXISTS marketing_banners (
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

CREATE TABLE IF NOT EXISTS content_blog_posts (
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

CREATE INDEX IF NOT EXISTS idx_marketing_campaigns_status ON marketing_campaigns(status);
CREATE INDEX IF NOT EXISTS idx_marketing_campaigns_created_by ON marketing_campaigns(created_by);
CREATE INDEX IF NOT EXISTS idx_marketing_newsletters_status ON marketing_newsletters(status);
CREATE INDEX IF NOT EXISTS idx_marketing_newsletters_created_by ON marketing_newsletters(created_by);
CREATE INDEX IF NOT EXISTS idx_marketing_banners_status ON marketing_banners(status);
CREATE INDEX IF NOT EXISTS idx_marketing_banners_created_by ON marketing_banners(created_by);
CREATE INDEX IF NOT EXISTS idx_content_blog_posts_status ON content_blog_posts(status);
CREATE INDEX IF NOT EXISTS idx_content_blog_posts_created_by ON content_blog_posts(created_by);
