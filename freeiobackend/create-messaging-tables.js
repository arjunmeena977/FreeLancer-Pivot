import { pool } from './src/config/db.js';

async function createMessagingTables() {
  try {
    console.log('Creating messaging tables...\n');

    // Create conversations table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS conversations (
        conversation_id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
        project_id uuid REFERENCES projects(project_id) ON DELETE SET NULL,
        participant_1 uuid REFERENCES accounts(user_id) ON DELETE CASCADE,
        participant_2 uuid REFERENCES accounts(user_id) ON DELETE CASCADE,
        last_message TEXT,
        last_message_at TIMESTAMP,
        unread_count_p1 INTEGER DEFAULT 0,
        unread_count_p2 INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(project_id, participant_1, participant_2)
      );
    `);
    console.log('✓ conversations table created');

    // Create messages table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS messages (
        message_id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
        conversation_id uuid REFERENCES conversations(conversation_id) ON DELETE CASCADE,
        sender_id uuid REFERENCES accounts(user_id) ON DELETE CASCADE,
        message_text TEXT,
        attachments TEXT[],
        is_read BOOLEAN DEFAULT FALSE,
        read_at TIMESTAMP,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log('✓ messages table created');

    // Create indexes
    await pool.query(`
      CREATE INDEX IF NOT EXISTS idx_conversations_participant_1 ON conversations(participant_1);
      CREATE INDEX IF NOT EXISTS idx_conversations_participant_2 ON conversations(participant_2);
      CREATE INDEX IF NOT EXISTS idx_conversations_project ON conversations(project_id);
      CREATE INDEX IF NOT EXISTS idx_messages_conversation ON messages(conversation_id);
      CREATE INDEX IF NOT EXISTS idx_messages_sender ON messages(sender_id);
    `);
    console.log('✓ indexes created');

    console.log('\n✅ All messaging tables created successfully!');
    console.log('\nYou can now use the messaging system.');
    
  } catch (error) {
    console.error('❌ Error creating tables:', error.message);
    throw error;
  } finally {
    await pool.end();
  }
}

createMessagingTables();
