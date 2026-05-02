-- Migration: Create project_reactions table
-- This table stores likes and dislikes for projects from freelancers

CREATE TABLE IF NOT EXISTS project_reactions (
  reaction_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id UUID NOT NULL REFERENCES projects(project_id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES accounts(user_id) ON DELETE CASCADE,
  reaction_type VARCHAR(20) NOT NULL CHECK (reaction_type IN ('like', 'dislike')),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(project_id, user_id) -- One user can have only one reaction per project
);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_project_reactions_project ON project_reactions(project_id);
CREATE INDEX IF NOT EXISTS idx_project_reactions_user ON project_reactions(user_id);
CREATE INDEX IF NOT EXISTS idx_project_reactions_type ON project_reactions(reaction_type);

-- Add trigger to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_project_reactions_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_project_reactions_updated_at
  BEFORE UPDATE ON project_reactions
  FOR EACH ROW
  EXECUTE FUNCTION update_project_reactions_updated_at();

-- Comments
COMMENT ON TABLE project_reactions IS 'Stores likes and dislikes for projects from freelancers';
COMMENT ON COLUMN project_reactions.reaction_type IS 'Type of reaction: like or dislike';
COMMENT ON COLUMN project_reactions.project_id IS 'Reference to the project being reacted to';
COMMENT ON COLUMN project_reactions.user_id IS 'Reference to the user (freelancer) who reacted';
