-- Add freelancer assessment badges table for Top 10% marking
CREATE TABLE IF NOT EXISTS freelancer_assessment_badges (
    freelancer_id uuid PRIMARY KEY REFERENCES accounts(user_id) ON DELETE CASCADE,
    is_top_ten_percent BOOLEAN DEFAULT FALSE,
    marked_by uuid REFERENCES accounts(user_id) ON DELETE SET NULL,
    marked_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_freelancer_assessment_badges_top_ten ON freelancer_assessment_badges(is_top_ten_percent);
CREATE INDEX IF NOT EXISTS idx_freelancer_assessment_badges_freelancer_id ON freelancer_assessment_badges(freelancer_id);

-- Ensure skill assessment certificates can be issued
ALTER TABLE certifications ADD COLUMN IF NOT EXISTS is_auto_issued BOOLEAN DEFAULT FALSE;
