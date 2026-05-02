-- Milestone workflow extensions (deliverables, notes, payment release)

ALTER TABLE milestones
  ADD COLUMN IF NOT EXISTS deliverables TEXT[];

ALTER TABLE milestones
  ADD COLUMN IF NOT EXISTS completion_notes TEXT,
  ADD COLUMN IF NOT EXISTS approval_notes TEXT,
  ADD COLUMN IF NOT EXISTS rejection_reason TEXT,
  ADD COLUMN IF NOT EXISTS rejection_feedback TEXT;

ALTER TABLE milestones
  ADD COLUMN IF NOT EXISTS completed_by uuid REFERENCES accounts(user_id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS approved_by uuid REFERENCES accounts(user_id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS rejected_by uuid REFERENCES accounts(user_id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS rejected_at TIMESTAMP;

ALTER TABLE milestones
  ADD COLUMN IF NOT EXISTS payment_released BOOLEAN DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS payment_released_at TIMESTAMP;

-- Allow 'rejected' status (keep 'disputed' as well)
DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM information_schema.constraint_column_usage
    WHERE table_name = 'milestones'
  ) THEN
    BEGIN
      ALTER TABLE milestones DROP CONSTRAINT IF EXISTS milestones_status_check;
    EXCEPTION WHEN undefined_object THEN
      -- ignore
    END;

    ALTER TABLE milestones
      ADD CONSTRAINT milestones_status_check
      CHECK (status IN ('pending', 'in_progress', 'completed', 'approved', 'rejected', 'disputed'));
  END IF;
END $$;
