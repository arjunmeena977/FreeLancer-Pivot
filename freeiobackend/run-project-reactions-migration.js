/**
 * Migration Script: Create Project Reactions Table
 * 
 * This script creates the project_reactions table for storing
 * likes and dislikes on projects from freelancers.
 * 
 * Usage: node backend/run-project-reactions-migration.js
 */

import { pool } from "./src/config/db.js";
import fs from "fs";
import path from "path";
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function runMigration() {
  try {
    console.log("🚀 Starting project_reactions table migration...");

    // Read the SQL migration file
    const migrationPath = path.join(__dirname, "src", "config", "migrations", "create_project_reactions_table.sql");
    const migrationSQL = fs.readFileSync(migrationPath, "utf8");

    // Execute the migration
    await pool.query(migrationSQL);

    console.log("✅ Project reactions table created successfully!");
    console.log("\n📊 Migration Details:");
    console.log("   - Table: project_reactions");
    console.log("   - Columns: reaction_id, project_id, user_id, reaction_type, created_at, updated_at");
    console.log("   - Constraints: UNIQUE(project_id, user_id), CHECK(reaction_type IN ('like', 'dislike'))");
    console.log("   - Indexes: idx_project_reactions_project, idx_project_reactions_user, idx_project_reactions_type");

    // Verify the table was created
    const result = await pool.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      AND table_name = 'project_reactions'
    `);

    if (result.rows.length > 0) {
      console.log("\n✅ Verification: Table exists in database");
    } else {
      console.log("\n⚠️  Warning: Table not found in database");
    }

    process.exit(0);
  } catch (error) {
    console.error("❌ Migration failed:", error);
    process.exit(1);
  }
}

runMigration();
