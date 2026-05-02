import { pool } from './src/config/db.js';
import fs from 'fs';

async function recreateTable() {
  try {
    const sql = `
-- ============================
-- FREELANCER LANGUAGES TABLE
-- ============================
CREATE TABLE freelancer_languages (
    lang_id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    freelancer_id uuid REFERENCES accounts(user_id) ON DELETE CASCADE,
    language_name VARCHAR(100) NOT NULL,
    proficiency_level VARCHAR(50) CHECK (proficiency_level IN ('basic', 'conversational', 'fluent', 'native')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(freelancer_id, language_name)
);

CREATE INDEX IF NOT EXISTS idx_freelancer_languages_freelancer_id ON freelancer_languages(freelancer_id);
`;
    
    await pool.query(sql);
    console.log('✓ freelancer_languages table created successfully');
    
  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    await pool.end();
  }
}

recreateTable();
