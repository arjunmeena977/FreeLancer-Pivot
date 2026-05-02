import { pool } from '../db.js';

const checkColumn = async () => {
    try {
        console.log('Checking columns in freelancer_profiles table...');

        const result = await pool.query(`
            SELECT column_name 
            FROM information_schema.columns 
            WHERE table_name = 'freelancer_profiles'
        `);

        console.log('Columns:', result.rows.map(r => r.column_name));
    } catch (error) {
        console.error('Check failed:', error);
    } finally {
        await pool.end();
    }
};

checkColumn();
