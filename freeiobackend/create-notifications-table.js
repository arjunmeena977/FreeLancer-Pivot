import { pool } from "./src/config/db.js";

async function createNotificationsTable() {
  try {
    console.log("Creating notifications table...");

    await pool.query(`
      CREATE TABLE IF NOT EXISTS notifications (
        notification_id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
        user_id uuid REFERENCES accounts(user_id) ON DELETE CASCADE,
        type VARCHAR(50) NOT NULL,
        title VARCHAR(255) NOT NULL,
        message TEXT NOT NULL,
        reference_id uuid,
        reference_type VARCHAR(50),
        is_read BOOLEAN DEFAULT false,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create index for better query performance
    await pool.query(`
      CREATE INDEX IF NOT EXISTS idx_notifications_user_id 
      ON notifications(user_id);
    `);

    await pool.query(`
      CREATE INDEX IF NOT EXISTS idx_notifications_is_read 
      ON notifications(user_id, is_read);
    `);

    console.log("✓ Notifications table created successfully!");
    process.exit(0);
  } catch (error) {
    console.error("Error creating notifications table:", error);
    process.exit(1);
  }
}

createNotificationsTable();
