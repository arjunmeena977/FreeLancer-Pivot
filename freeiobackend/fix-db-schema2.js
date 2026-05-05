import { pool } from './src/config/db.js';

async function fixSchema() {
  try {
    console.log('Fixing database schema...');
    
    // Create extension if not exists
    await pool.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp";`);

    // Create notifications table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS notifications (
        notification_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        user_id UUID REFERENCES accounts(user_id) ON DELETE CASCADE,
        type VARCHAR(50) NOT NULL,
        title VARCHAR(255) NOT NULL,
        message TEXT NOT NULL,
        reference_id VARCHAR(255),
        reference_type VARCHAR(50),
        is_read BOOLEAN DEFAULT false,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log('✅ notifications table created or already exists.');

    // Add index
    await pool.query(`
      CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);
    `);

    // Create project_reactions table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS project_reactions (
        reaction_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        user_id UUID REFERENCES accounts(user_id) ON DELETE CASCADE,
        project_id UUID REFERENCES projects(project_id) ON DELETE CASCADE,
        reaction_type VARCHAR(50) NOT NULL CHECK (reaction_type IN ('like', 'dislike')),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(project_id, user_id)
      );
    `);
    console.log('✅ project_reactions table created or already exists.');

    // Add indexes
    await pool.query(`
      CREATE INDEX IF NOT EXISTS idx_project_reactions_project_id ON project_reactions(project_id);
      CREATE INDEX IF NOT EXISTS idx_project_reactions_user_id ON project_reactions(user_id);
    `);

    // Add phone column to freelancer_profiles if it doesn't exist
    const checkColQuery = `
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'freelancer_profiles' AND column_name = 'phone';
    `;
    const res = await pool.query(checkColQuery);
    
    if (res.rows.length === 0) {
      await pool.query(`
        ALTER TABLE freelancer_profiles 
        ADD COLUMN phone VARCHAR(50);
      `);
      console.log('✅ phone column added to freelancer_profiles.');
    } else {
      console.log('✅ phone column already exists in freelancer_profiles.');
    }

    process.exit(0);
  } catch (error) {
    console.error('❌ Error fixing schema:', error);
    process.exit(1);
  }
}

fixSchema();
