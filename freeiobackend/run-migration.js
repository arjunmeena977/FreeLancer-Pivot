import { pool } from "./src/config/db.js";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Only run primary numbered migrations
const PRIMARY_MIGRATIONS = [
    "001_onboarding_tables.sql",
    "002_client_profiles.sql",
    "003_add_missing_freelancer_tables.sql",
    "004_add_core_tables.sql",
    "005_add_education_experience_awards.sql",
    "005_social_accounts.sql",
    "006_milestone_workflow.sql",
    "007_marketing_content_tables.sql",
    "008_support_content_admin_tables.sql",
    "009_marketing_automation.sql",
    "009_subscription_membership_plans.sql",
    "010_seo_cms_marketing_tools.sql",
    "011_assessment_badges_and_certificates.sql",
    "015_gigs_shop_and_tools.sql",
    "016_subscription_sales_offers.sql",
];

async function runAllMigrations() {
    try {
        const migrationsDir = path.join(__dirname, "./src/config/migrations");
        const failedMigrations = [];
        let completedCount = 0;

        console.log(`Running ${PRIMARY_MIGRATIONS.length} primary migrations...\n`);

        for (const file of PRIMARY_MIGRATIONS) {
            const sqlPath = path.join(migrationsDir, file);
            
            if (!fs.existsSync(sqlPath)) {
                console.log(`⊘ Skipped (not found): ${file}`);
                continue;
            }

            try {
                const sql = fs.readFileSync(sqlPath, "utf8");
                console.log(`[${new Date().toISOString()}] Running: ${file}`);
                await pool.query(sql);
                console.log(`✓ Completed: ${file}\n`);
                completedCount++;
            } catch (error) {
                console.warn(`⚠ Failed: ${file} - ${error.message}\n`);
                failedMigrations.push({ file, error: error.message });
            }
        }

        console.log(`\n✓ Migration Summary:`);
        console.log(`  Completed: ${completedCount}/${PRIMARY_MIGRATIONS.length}`);
        
        if (failedMigrations.length > 0) {
            console.log(`\n⚠ Failed migrations (may require manual review):`);
            failedMigrations.forEach(({ file, error }) => {
                console.log(`  - ${file}: ${error}`);
            });
        }

        process.exit(failedMigrations.length > 0 ? 1 : 0);
    } catch (error) {
        console.error("\n✗ Migration runner failed:", error.message);
        process.exit(1);
    }
}

runAllMigrations();
