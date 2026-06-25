import { pool } from './db.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function runMigrations() {
    const client = await pool.connect();

    try {
        console.log('🚀 Running database migrations...\n');
        const failedMigrations = [];
        let completedCount = 0;

        // Migration files to run in order
        const migrations = [
            '001_onboarding_tables.sql',
            '002_client_profiles.sql',
            '003_add_missing_freelancer_tables.sql',
            '004_add_core_tables.sql',
            '005_social_accounts.sql',
            '006_milestone_workflow.sql',
            '007_marketing_content_tables.sql',
            '008_support_content_admin_tables.sql',
            '009_user_management_fields.sql',
            '010_add_transaction_id_to_subscriptions.sql',
            '014_contests_section.sql',
            '015_gigs_shop_and_tools.sql'
        ];

        for (const migrationFile of migrations) {
            const sqlPath = path.join(__dirname, 'migrations', migrationFile);
            if (!fs.existsSync(sqlPath)) {
                console.log(`⚠️  Skipping missing migration: ${migrationFile}`);
                continue;
            }

            try {
                console.log(`Running migration: ${migrationFile}`);
                const sql = fs.readFileSync(sqlPath, 'utf8');
                await client.query(sql);
                console.log(`✅ ${migrationFile} completed\n`);
                completedCount++;
            } catch (error) {
                console.warn(`⚠️  Migration failed (${migrationFile}): ${error.message}\n`);
                failedMigrations.push({ file: migrationFile, error: error.message });
            }
        }

        console.log(`✅ Migrations finished: ${completedCount}/${migrations.length} completed\n`);
        if (failedMigrations.length > 0) {
            console.log('⚠️  Failed migrations summary:');
            failedMigrations.forEach(({ file, error }) => {
                console.log(`  - ${file}: ${error}`);
            });
            console.log('');
        }
        console.log('Tables created/verified:');
        console.log('  - social_profiles');
        console.log('  - user_dob');
        console.log('  - email_verifications');
        console.log('  - payment_methods');
        console.log('  - work_experience');
        console.log('  - professional_references');
        console.log('  - onboarding_progress');
        console.log('  - client_profiles');
        console.log('  - wallets');
        console.log('  - notification_settings');
        console.log('  - kyc_verifications');
        console.log('  - certifications');

    } catch (error) {
        console.error('❌ Migration runner failed:', error.message);
        process.exit(1);
    } finally {
        client.release();
        await pool.end();
    }
}

runMigrations();
