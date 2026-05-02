import { pool } from '../db.js';

const runMigration = async () => {
    try {
        console.log('Attempting to add profile_picture to accounts...');

        await pool.query(`
            ALTER TABLE accounts
            ADD COLUMN IF NOT EXISTS profile_picture VARCHAR(500);
        `);

        console.log('SUCCESS: Added profile_picture to accounts table');
    } catch (error) {
        console.error('Migration failed:', error);
    } finally {
        await pool.end();
    }
};

runMigration();
