import { pool } from "./src/config/db.js";

async function verifyTables() {
    try {
        const result = await pool.query(`
            SELECT table_name 
            FROM information_schema.tables 
            WHERE table_schema = 'public' 
            AND table_name IN ('freelancer_assessment_badges', 'certifications')
            ORDER BY table_name
        `);

        if (result.rows.length === 0) {
            console.log("⚠ No assessment tables found");
            process.exit(1);
        }

        console.log("✓ Assessment Tables Verified:");
        result.rows.forEach(row => {
            console.log(`  - ${row.table_name}`);
        });

        // Check freelancer_assessment_badges columns
        const columnsResult = await pool.query(`
            SELECT column_name, data_type 
            FROM information_schema.columns 
            WHERE table_name = 'freelancer_assessment_badges'
            ORDER BY ordinal_position
        `);

        console.log("\n✓ freelancer_assessment_badges columns:");
        columnsResult.rows.forEach(col => {
            console.log(`  - ${col.column_name}: ${col.data_type}`);
        });

        process.exit(0);
    } catch (error) {
        console.error("✗ Verification failed:", error.message);
        process.exit(1);
    }
}

verifyTables();
