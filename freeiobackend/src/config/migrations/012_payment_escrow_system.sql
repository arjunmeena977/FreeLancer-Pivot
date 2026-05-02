-- =============================================
-- 012: Payment & Escrow System (§8)
-- Adds escrow_deposits, invoices tables
-- and a platform_commission column on milestones
-- =============================================

-- Escrow deposits: client funds locked for a project
CREATE TABLE IF NOT EXISTS escrow_deposits (
    deposit_id   uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id   uuid NOT NULL REFERENCES projects(project_id) ON DELETE CASCADE,
    client_id    uuid NOT NULL REFERENCES accounts(user_id),
    amount       DECIMAL(12, 2) NOT NULL CHECK (amount > 0),
    status       VARCHAR(50) NOT NULL DEFAULT 'held'
                 CHECK (status IN ('held', 'partially_released', 'released', 'refunded')),
    funded_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    released_at  TIMESTAMP,
    notes        TEXT,
    created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_escrow_project ON escrow_deposits(project_id);
CREATE INDEX IF NOT EXISTS idx_escrow_client  ON escrow_deposits(client_id);

-- Invoices: auto-generated for every milestone payment
CREATE TABLE IF NOT EXISTS invoices (
    invoice_id      uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    invoice_number  VARCHAR(50) NOT NULL UNIQUE,
    project_id      uuid REFERENCES projects(project_id),
    milestone_id    uuid REFERENCES milestones(milestone_id),
    transaction_id  uuid REFERENCES transactions(transaction_id),

    -- Parties
    payer_id        uuid REFERENCES accounts(user_id),   -- client
    payee_id        uuid REFERENCES accounts(user_id),   -- freelancer

    -- Amounts
    gross_amount    DECIMAL(12, 2) NOT NULL,              -- full milestone amount
    commission_rate DECIMAL(5, 4) NOT NULL DEFAULT 0.15,  -- 15 %
    commission_amount DECIMAL(12, 2) NOT NULL,            -- gross × rate
    net_amount      DECIMAL(12, 2) NOT NULL,              -- freelancer receives
    currency        VARCHAR(10) DEFAULT 'USD',

    -- Metadata
    description     TEXT,
    status          VARCHAR(50) DEFAULT 'issued'
                    CHECK (status IN ('issued', 'paid', 'cancelled', 'refunded')),
    issued_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    paid_at         TIMESTAMP,
    due_date        TIMESTAMP,

    -- Tax (optional)
    tax_rate        DECIMAL(5, 4) DEFAULT 0,
    tax_amount      DECIMAL(12, 2) DEFAULT 0,

    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_invoice_project ON invoices(project_id);
CREATE INDEX IF NOT EXISTS idx_invoice_payer   ON invoices(payer_id);
CREATE INDEX IF NOT EXISTS idx_invoice_payee   ON invoices(payee_id);
CREATE INDEX IF NOT EXISTS idx_invoice_number  ON invoices(invoice_number);

-- Add commission tracking columns to milestones (if not present)
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns
                 WHERE table_name = 'milestones' AND column_name = 'commission_amount') THEN
    ALTER TABLE milestones ADD COLUMN commission_amount DECIMAL(12, 2) DEFAULT 0;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns
                 WHERE table_name = 'milestones' AND column_name = 'net_amount') THEN
    ALTER TABLE milestones ADD COLUMN net_amount DECIMAL(12, 2);
  END IF;
END $$;
