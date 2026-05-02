-- =====================================================
-- AI & Smart Systems Database Migrations
-- Run this file to create all required tables
-- =====================================================

-- Execute with: psql -U postgres -d freelance -f create-ai-tables.sql

BEGIN;

-- =====================================================
-- TABLE 1: AI Project Matches
-- Stores AI-generated project suggestions for freelancers
-- =====================================================

CREATE TABLE IF NOT EXISTS ai_project_matches (
  match_id SERIAL PRIMARY KEY,
  freelancer_id uuid NOT NULL REFERENCES accounts(user_id) ON DELETE CASCADE,
  project_id uuid NOT NULL REFERENCES projects(project_id) ON DELETE CASCADE,
  match_score DECIMAL(3,2) NOT NULL CHECK (match_score >= 0 AND match_score <= 1),
  reasoning TEXT,
  skills_matched TEXT[],
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  viewed_at TIMESTAMP,
  applied_at TIMESTAMP,
  dismissed_at TIMESTAMP,
  
  -- Ensure unique freelancer-project combination
  CONSTRAINT unique_freelancer_project UNIQUE(freelancer_id, project_id)
);

-- Indexes for faster queries
CREATE INDEX IF NOT EXISTS idx_ai_matches_freelancer 
  ON ai_project_matches(freelancer_id);

CREATE INDEX IF NOT EXISTS idx_ai_matches_score 
  ON ai_project_matches(match_score DESC);

CREATE INDEX IF NOT EXISTS idx_ai_matches_created 
  ON ai_project_matches(created_at DESC);

-- Index for filtering non-dismissed suggestions
CREATE INDEX IF NOT EXISTS idx_ai_matches_active 
  ON ai_project_matches(freelancer_id, dismissed_at) 
  WHERE dismissed_at IS NULL;

COMMENT ON TABLE ai_project_matches IS 'Stores AI-generated project recommendations for freelancers';
COMMENT ON COLUMN ai_project_matches.match_score IS 'AI-calculated match score from 0.00 to 1.00';
COMMENT ON COLUMN ai_project_matches.reasoning IS 'AI explanation for why this project matches';
COMMENT ON COLUMN ai_project_matches.skills_matched IS 'Array of skills that matched between freelancer and project';

-- =====================================================
-- TABLE 2: AI Verifications
-- Stores AI-detected anomalies, fake profiles, suspicious activity
-- =====================================================

CREATE TABLE IF NOT EXISTS ai_verifications (
  verification_id SERIAL PRIMARY KEY,
  target_type VARCHAR(20) NOT NULL CHECK (target_type IN ('account', 'project', 'bid', 'profile')),
  target_id uuid NOT NULL,
  verification_type VARCHAR(50) NOT NULL,
  confidence_score DECIMAL(3,2) NOT NULL CHECK (confidence_score >= 0 AND confidence_score <= 1),
  details JSONB,
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'dismissed', 'resolved')),
  reviewed_by uuid REFERENCES accounts(user_id),
  reviewed_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for efficient lookups
CREATE INDEX IF NOT EXISTS idx_ai_verifications_target 
  ON ai_verifications(target_type, target_id);

CREATE INDEX IF NOT EXISTS idx_ai_verifications_status 
  ON ai_verifications(status);

CREATE INDEX IF NOT EXISTS idx_ai_verifications_score 
  ON ai_verifications(confidence_score DESC);

CREATE INDEX IF NOT EXISTS idx_ai_verifications_type 
  ON ai_verifications(verification_type);

-- Index for pending high-confidence alerts
CREATE INDEX IF NOT EXISTS idx_ai_verifications_alerts 
  ON ai_verifications(status, confidence_score DESC, created_at DESC) 
  WHERE status = 'pending';

COMMENT ON TABLE ai_verifications IS 'AI-detected fraud, fake profiles, and suspicious activity';
COMMENT ON COLUMN ai_verifications.target_type IS 'Type of entity being verified: account, project, bid, or profile';
COMMENT ON COLUMN ai_verifications.verification_type IS 'Specific issue type: profile_fake, duplicate_account, suspicious_bid, fake_job';
COMMENT ON COLUMN ai_verifications.confidence_score IS 'AI confidence in the detection from 0.00 to 1.00';
COMMENT ON COLUMN ai_verifications.details IS 'JSON object with detailed analysis and red flags';

-- =====================================================
-- TABLE 3: Freelancer Ranking Scores
-- Stores calculated ranking/reputation scores for freelancers
-- =====================================================

CREATE TABLE IF NOT EXISTS freelancer_ranking_scores (
  score_id SERIAL PRIMARY KEY,
  freelancer_id uuid NOT NULL UNIQUE REFERENCES accounts(user_id) ON DELETE CASCADE,
  overall_score DECIMAL(5,2) DEFAULT 0 CHECK (overall_score >= 0 AND overall_score <= 100),
  quality_score DECIMAL(5,2) DEFAULT 0 CHECK (quality_score >= 0 AND quality_score <= 100),
  reliability_score DECIMAL(5,2) DEFAULT 0 CHECK (reliability_score >= 0 AND reliability_score <= 100),
  communication_score DECIMAL(5,2) DEFAULT 0 CHECK (communication_score >= 0 AND communication_score <= 100),
  completion_rate DECIMAL(5,2) DEFAULT 0 CHECK (completion_rate >= 0 AND completion_rate <= 100),
  avg_rating DECIMAL(3,2) DEFAULT 0 CHECK (avg_rating >= 0 AND avg_rating <= 5),
  total_projects INTEGER DEFAULT 0 CHECK (total_projects >= 0),
  recent_projects INTEGER DEFAULT 0 CHECK (recent_projects >= 0),
  badges TEXT[],
  rank_category VARCHAR(20) CHECK (rank_category IN ('beginner', 'intermediate', 'expert', 'top_rated')),
  last_calculated TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for leaderboards and rankings
CREATE INDEX IF NOT EXISTS idx_ranking_scores_overall 
  ON freelancer_ranking_scores(overall_score DESC);

CREATE INDEX IF NOT EXISTS idx_ranking_scores_category 
  ON freelancer_ranking_scores(rank_category);

CREATE INDEX IF NOT EXISTS idx_ranking_scores_quality 
  ON freelancer_ranking_scores(quality_score DESC);

CREATE INDEX IF NOT EXISTS idx_ranking_scores_recent 
  ON freelancer_ranking_scores(recent_projects DESC);

-- Index for badge filtering
CREATE INDEX IF NOT EXISTS idx_ranking_scores_badges 
  ON freelancer_ranking_scores USING GIN(badges);

COMMENT ON TABLE freelancer_ranking_scores IS 'Calculated ranking and reputation scores for freelancers';
COMMENT ON COLUMN freelancer_ranking_scores.overall_score IS 'Weighted overall score from 0-100';
COMMENT ON COLUMN freelancer_ranking_scores.quality_score IS 'Score based on ratings and reviews (0-100)';
COMMENT ON COLUMN freelancer_ranking_scores.reliability_score IS 'Score based on success rate and completion rate (0-100)';
COMMENT ON COLUMN freelancer_ranking_scores.communication_score IS 'Score based on response time and communication quality (0-100)';
COMMENT ON COLUMN freelancer_ranking_scores.badges IS 'Array of earned badges: top_rated, expert, rising_talent, etc.';
COMMENT ON COLUMN freelancer_ranking_scores.rank_category IS 'Overall rank tier: beginner, intermediate, expert, top_rated';

-- =====================================================
-- TABLE 4: AI Usage Logs (Optional - for cost tracking)
-- Track AI API usage and costs
-- =====================================================

CREATE TABLE IF NOT EXISTS ai_usage_logs (
  log_id SERIAL PRIMARY KEY,
  user_id uuid REFERENCES accounts(user_id),
  operation VARCHAR(50) NOT NULL,
  feature VARCHAR(50) NOT NULL,
  tokens_used INTEGER,
  cost_usd DECIMAL(10,6),
  model_used VARCHAR(50),
  success BOOLEAN DEFAULT true,
  error_message TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_ai_usage_logs_date 
  ON ai_usage_logs(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_ai_usage_logs_user 
  ON ai_usage_logs(user_id);

CREATE INDEX IF NOT EXISTS idx_ai_usage_logs_feature 
  ON ai_usage_logs(feature);

COMMENT ON TABLE ai_usage_logs IS 'Optional: Track AI API usage for cost monitoring and analytics';

-- =====================================================
-- HELPER FUNCTIONS
-- =====================================================

-- Function to get AI match suggestions for a freelancer
CREATE OR REPLACE FUNCTION get_ai_suggestions(p_freelancer_id uuid, p_limit INTEGER DEFAULT 10)
RETURNS TABLE (
  match_id INTEGER,
  project_id uuid,
  project_title VARCHAR,
  match_score DECIMAL,
  skills_matched TEXT[],
  reasoning TEXT,
  budget_min DECIMAL,
  budget_max DECIMAL,
  created_at TIMESTAMP
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    m.match_id,
    m.project_id,
    p.title as project_title,
    m.match_score,
    m.skills_matched,
    m.reasoning,
    p.budget_min,
    p.budget_max,
    m.created_at
  FROM ai_project_matches m
  JOIN projects p ON p.project_id = m.project_id
  WHERE m.freelancer_id = p_freelancer_id
    AND m.dismissed_at IS NULL
    AND p.status = 'open'
  ORDER BY m.match_score DESC, m.created_at DESC
  LIMIT p_limit;
END;
$$ LANGUAGE plpgsql;

COMMENT ON FUNCTION get_ai_suggestions IS 'Retrieve AI project suggestions for a freelancer';

-- Function to get top-ranked freelancers
CREATE OR REPLACE FUNCTION get_top_freelancers(p_category VARCHAR DEFAULT NULL, p_limit INTEGER DEFAULT 20)
RETURNS TABLE (
  freelancer_id uuid,
  overall_score DECIMAL,
  rank_category VARCHAR,
  badges TEXT[],
  total_projects INTEGER,
  avg_rating DECIMAL
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    frs.freelancer_id,
    frs.overall_score,
    frs.rank_category,
    frs.badges,
    frs.total_projects,
    frs.avg_rating
  FROM freelancer_ranking_scores frs
  JOIN freelancer_profiles fp ON fp.freelancer_id = frs.freelancer_id
  WHERE p_category IS NULL OR fp.category = p_category
  ORDER BY frs.overall_score DESC
  LIMIT p_limit;
END;
$$ LANGUAGE plpgsql;

COMMENT ON FUNCTION get_top_freelancers IS 'Get top-ranked freelancers, optionally filtered by category';

-- Function to get pending verification alerts
CREATE OR REPLACE FUNCTION get_verification_alerts(p_limit INTEGER DEFAULT 50)
RETURNS TABLE (
  verification_id INTEGER,
  target_type VARCHAR,
  target_id INTEGER,
  verification_type VARCHAR,
  confidence_score DECIMAL,
  details JSONB,
  created_at TIMESTAMP
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    v.verification_id,
    v.target_type,
    v.target_id,
    v.verification_type,
    v.confidence_score,
    v.details,
    v.created_at
  FROM ai_verifications v
  WHERE v.status = 'pending'
  ORDER BY v.confidence_score DESC, v.created_at DESC
  LIMIT p_limit;
END;
$$ LANGUAGE plpgsql;

COMMENT ON FUNCTION get_verification_alerts IS 'Get pending AI verification alerts sorted by confidence';

-- =====================================================
-- TRIGGERS
-- =====================================================

-- Auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_freelancer_ranking_scores_updated_at
  BEFORE UPDATE ON freelancer_ranking_scores
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

COMMIT;

-- =====================================================
-- VERIFICATION QUERIES
-- Check if tables were created successfully
-- =====================================================

SELECT 'Tables created successfully!' AS status;

SELECT 
  table_name,
  pg_size_pretty(pg_total_relation_size(quote_ident(table_name))) AS size
FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_name IN (
    'ai_project_matches',
    'ai_verifications',
    'freelancer_ranking_scores',
    'ai_usage_logs'
  )
ORDER BY table_name;

-- =====================================================
-- SAMPLE DATA (Optional - for testing)
-- Uncomment to insert test data
-- =====================================================

/*
-- Sample AI match (requires existing freelancer and project)
INSERT INTO ai_project_matches (freelancer_id, project_id, match_score, reasoning, skills_matched)
VALUES (1, 1, 0.85, 'Strong skill match in JavaScript and React', ARRAY['JavaScript', 'React', 'Node.js']);

-- Sample ranking score (requires existing freelancer)
INSERT INTO freelancer_ranking_scores (
  freelancer_id, overall_score, quality_score, reliability_score,
  communication_score, rank_category, badges
)
VALUES (
  1, 87.50, 90.00, 85.00, 88.00, 'expert',
  ARRAY['expert', 'highly_reliable', 'excellent_reviews']
);

-- Sample verification alert
INSERT INTO ai_verifications (
  target_type, target_id, verification_type,
  confidence_score, details, status
)
VALUES (
  'account', 1, 'profile_fake', 0.75,
  '{"red_flags": ["Generic bio", "Too many skills"], "recommendation": "Manual review needed"}',
  'pending'
);
*/

-- =====================================================
-- END OF MIGRATIONS
-- =====================================================
