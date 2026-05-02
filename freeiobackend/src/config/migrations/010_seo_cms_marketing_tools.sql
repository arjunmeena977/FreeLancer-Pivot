-- ====================================================
-- Migration: 010_seo_cms_marketing_tools.sql
-- Description: SEO, CMS & marketing tooling for Marketing Admin
-- ====================================================

ALTER TABLE content_blog_posts
    ADD COLUMN IF NOT EXISTS slug VARCHAR(255),
    ADD COLUMN IF NOT EXISTS excerpt TEXT,
    ADD COLUMN IF NOT EXISTS content TEXT,
    ADD COLUMN IF NOT EXISTS meta_title VARCHAR(255),
    ADD COLUMN IF NOT EXISTS meta_description TEXT,
    ADD COLUMN IF NOT EXISTS schema_json JSONB,
    ADD COLUMN IF NOT EXISTS cover_image VARCHAR(500),
    ADD COLUMN IF NOT EXISTS cover_image_alt_text VARCHAR(255);

ALTER TABLE content_cms_pages
    ADD COLUMN IF NOT EXISTS meta_title VARCHAR(255),
    ADD COLUMN IF NOT EXISTS meta_description TEXT,
    ADD COLUMN IF NOT EXISTS schema_json JSONB;

ALTER TABLE projects
    ADD COLUMN IF NOT EXISTS slug VARCHAR(255),
    ADD COLUMN IF NOT EXISTS meta_title VARCHAR(255),
    ADD COLUMN IF NOT EXISTS meta_description TEXT,
    ADD COLUMN IF NOT EXISTS schema_json JSONB;

ALTER TABLE freelancer_profiles
    ADD COLUMN IF NOT EXISTS slug VARCHAR(255),
    ADD COLUMN IF NOT EXISTS meta_title VARCHAR(255),
    ADD COLUMN IF NOT EXISTS meta_description TEXT,
    ADD COLUMN IF NOT EXISTS schema_json JSONB,
    ADD COLUMN IF NOT EXISTS profile_picture_alt_text VARCHAR(255),
    ADD COLUMN IF NOT EXISTS cover_image_alt_text VARCHAR(255);

CREATE TABLE IF NOT EXISTS seo_site_settings (
    settings_id INTEGER PRIMARY KEY DEFAULT 1,
    site_title VARCHAR(255) DEFAULT 'Freeio',
    default_meta_description TEXT DEFAULT 'Find projects, hire freelancers, and grow your business on Freeio.',
    default_schema_json JSONB,
    robots_txt TEXT DEFAULT 'User-agent: *\nAllow: /\nSitemap: {{FRONTEND_URL}}/sitemap.xml',
    sitemap_enabled BOOLEAN DEFAULT TRUE,
    robots_enabled BOOLEAN DEFAULT TRUE,
    updated_by uuid REFERENCES accounts(user_id) ON DELETE SET NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT seo_site_settings_singleton CHECK (settings_id = 1)
);

INSERT INTO seo_site_settings (settings_id)
VALUES (1)
ON CONFLICT (settings_id) DO NOTHING;

CREATE TABLE IF NOT EXISTS seo_media_assets (
    asset_id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    file_path VARCHAR(500) UNIQUE NOT NULL,
    alt_text VARCHAR(255) NOT NULL,
    entity_type VARCHAR(100),
    entity_id uuid,
    field_name VARCHAR(100),
    original_name VARCHAR(255),
    created_by uuid REFERENCES accounts(user_id) ON DELETE SET NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_content_blog_posts_slug ON content_blog_posts(slug);
CREATE UNIQUE INDEX IF NOT EXISTS idx_projects_slug ON projects(slug);
CREATE UNIQUE INDEX IF NOT EXISTS idx_freelancer_profiles_slug ON freelancer_profiles(slug);
CREATE INDEX IF NOT EXISTS idx_seo_media_assets_entity ON seo_media_assets(entity_type, entity_id);
