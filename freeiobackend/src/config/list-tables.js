import { pool } from './db.js';

async function listAllTables() {
    const client = await pool.connect();

    try {
        console.log('📋 Fetching all tables from database...\n');

        // Get all tables in public schema
        const result = await client.query(`
      SELECT 
        table_name,
        (SELECT COUNT(*) FROM information_schema.columns 
         WHERE table_schema = 'public' AND table_name = t.table_name) as column_count
      FROM information_schema.tables t
      WHERE table_schema = 'public' 
        AND table_type = 'BASE TABLE'
      ORDER BY table_name;
    `);

        console.log(`Found ${result.rows.length} tables:\n`);
        console.log('TABLE NAME                          | COLUMNS');
        console.log('------------------------------------|---------');

        result.rows.forEach(row => {
            console.log(`${row.table_name.padEnd(35)} | ${row.column_count}`);
        });

        console.log('\n📝 Checking for onboarding-related tables:\n');

        const onboardingTables = [
            'onboarding_progress',
            'social_profiles',
            'user_dob',
            'email_verifications',
            'payment_methods',
            'work_experience',
            'professional_references',
            'freelancer_languages'
        ];

        for (const tableName of onboardingTables) {
            const exists = result.rows.some(row => row.table_name === tableName);
            const status = exists ? '✅ EXISTS' : '❌ MISSING';
            console.log(`${status} - ${tableName}`);
        }

        console.log('\n🔍 Getting detailed schema for missing tables...\n');

        // Check for tables with similar names
        const similarTables = result.rows.filter(row =>
            row.table_name.includes('dob') ||
            row.table_name.includes('birth') ||
            row.table_name.includes('language') ||
            row.table_name.includes('social')
        );

        if (similarTables.length > 0) {
            console.log('Found potentially related tables:');
            similarTables.forEach(row => {
                console.log(`  - ${row.table_name}`);
            });
        }

    } catch (error) {
        console.error('❌ Error:', error.message);
    } finally {
        client.release();
        await pool.end();
    }
}

listAllTables();
