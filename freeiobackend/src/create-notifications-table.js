import { pool } from './config/db.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function runMigration() {
  try {
    const sql = fs.readFileSync(
      path.join(__dirname, 'config', 'migrations', 'create_notifications_table.sql'),
      'utf8'
    );

    await pool.query(sql);
    console.log('✅ Notifications table created successfully');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error creating notifications table:', error.message);
    process.exit(1);
  }
}

runMigration();
