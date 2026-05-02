-- 014_contests_section.sql
-- Contests section (Freelancer.com-style design contests)

CREATE TABLE IF NOT EXISTS contests (
  contest_id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  client_id uuid NOT NULL REFERENCES accounts(user_id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  brief TEXT NOT NULL,
  category VARCHAR(120),
  prize_amount DECIMAL(12,2) NOT NULL CHECK (prize_amount > 0),
  guaranteed BOOLEAN DEFAULT FALSE,
  visibility VARCHAR(20) DEFAULT 'public' CHECK (visibility IN ('public','private')),
  deadline TIMESTAMP NOT NULL,
  status VARCHAR(30) DEFAULT 'open' CHECK (status IN ('draft','open','in_review','awarded','closed','cancelled')),
  winning_entry_id uuid,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS contest_entries (
  entry_id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  contest_id uuid NOT NULL REFERENCES contests(contest_id) ON DELETE CASCADE,
  freelancer_id uuid NOT NULL REFERENCES accounts(user_id) ON DELETE CASCADE,
  entry_title VARCHAR(255) NOT NULL,
  description TEXT,
  design_url TEXT,
  attachment_url TEXT,
  status VARCHAR(30) DEFAULT 'submitted' CHECK (status IN ('submitted','shortlisted','winner','rejected')),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE contests
  ADD CONSTRAINT IF NOT EXISTS fk_contests_winning_entry
  FOREIGN KEY (winning_entry_id) REFERENCES contest_entries(entry_id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_contests_client_id ON contests(client_id);
CREATE INDEX IF NOT EXISTS idx_contests_status ON contests(status);
CREATE INDEX IF NOT EXISTS idx_contests_deadline ON contests(deadline);

CREATE INDEX IF NOT EXISTS idx_contest_entries_contest_id ON contest_entries(contest_id);
CREATE INDEX IF NOT EXISTS idx_contest_entries_freelancer_id ON contest_entries(freelancer_id);
CREATE INDEX IF NOT EXISTS idx_contest_entries_status ON contest_entries(status);
