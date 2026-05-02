-- 013_dispute_resolution_workflow.sql
-- Implements dispute workflow enhancements:
-- - evidence uploads from both client and freelancer
-- - admin decision outcomes (release/refund/split)
-- - permanent audit trail of admin decisions

ALTER TABLE disputes
  ADD COLUMN IF NOT EXISTS decision_outcome VARCHAR(50)
    CHECK (decision_outcome IN ('release_to_freelancer', 'refund_to_client', 'split_settlement')),
  ADD COLUMN IF NOT EXISTS release_to_freelancer DECIMAL(10, 2) DEFAULT 0,
  ADD COLUMN IF NOT EXISTS refund_to_client DECIMAL(10, 2) DEFAULT 0,
  ADD COLUMN IF NOT EXISTS resolved_by_admin_id uuid REFERENCES accounts(user_id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS evidence_deadline TIMESTAMP,
  ADD COLUMN IF NOT EXISTS decision_notes TEXT;

CREATE TABLE IF NOT EXISTS dispute_evidence (
  evidence_id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  dispute_id uuid NOT NULL REFERENCES disputes(dispute_id) ON DELETE CASCADE,
  uploader_user_id uuid NOT NULL REFERENCES accounts(user_id) ON DELETE CASCADE,
  file_path TEXT NOT NULL,
  original_name TEXT,
  mime_type TEXT,
  file_size BIGINT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_dispute_evidence_dispute_id ON dispute_evidence(dispute_id);
CREATE INDEX IF NOT EXISTS idx_dispute_evidence_uploader ON dispute_evidence(uploader_user_id);

CREATE TABLE IF NOT EXISTS dispute_decisions (
  decision_id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  dispute_id uuid NOT NULL REFERENCES disputes(dispute_id) ON DELETE CASCADE,
  admin_user_id uuid NOT NULL REFERENCES accounts(user_id) ON DELETE CASCADE,
  outcome VARCHAR(50) NOT NULL
    CHECK (outcome IN ('release_to_freelancer', 'refund_to_client', 'split_settlement')),
  release_to_freelancer DECIMAL(10, 2) NOT NULL DEFAULT 0,
  refund_to_client DECIMAL(10, 2) NOT NULL DEFAULT 0,
  decision_note TEXT,
  evidence_summary TEXT,
  email_sent_client BOOLEAN DEFAULT FALSE,
  email_sent_freelancer BOOLEAN DEFAULT FALSE,
  metadata JSONB,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_dispute_decisions_dispute_id ON dispute_decisions(dispute_id);
CREATE INDEX IF NOT EXISTS idx_dispute_decisions_admin ON dispute_decisions(admin_user_id);
