import { pool } from "./src/config/db.js";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function runMigration() {
  try {
    console.log("🚀 Running database migration: add_account_status_fields.sql");
    
    const migrationPath = path.join(__dirname, "src/migrations/add_account_status_fields.sql");
    const migrationSQL = fs.readFileSync(migrationPath, "utf8");
    
    await pool.query(migrationSQL);
    
    console.log("✅ Migration completed successfully!");
    console.log("   - Added account_status column to accounts table");
    console.log("   - Added ban tracking fields (banned_reason, banned_by, banned_at, etc.)");
    console.log("   - Added admin verification fields to kyc_verifications table");
    console.log("   - Created indexes for better query performance");
    
    process.exit(0);
  } catch (error) {
    console.error("❌ Migration failed:", error);
    process.exit(1);
  }
}

runMigration();
