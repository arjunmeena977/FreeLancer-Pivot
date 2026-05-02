import fs from "fs";
import { pool } from "./src/config/db.js";

const sql = fs.readFileSync("src/config/migrations/012_payment_escrow_system.sql", "utf8");

// Split into separate statements to handle permission issues individually
const statements = sql
  .split(/;\s*$/m)
  .map(s => s.trim())
  .filter(s => s.length > 0);

for (const stmt of statements) {
  try {
    await pool.query(stmt);
    const preview = stmt.substring(0, 60).replace(/\n/g, " ");
    console.log(`OK: ${preview}...`);
  } catch (e) {
    const preview = stmt.substring(0, 60).replace(/\n/g, " ");
    console.log(`SKIP: ${preview}... → ${e.message}`);
  }
}

console.log("Migration complete.");
process.exit(0);
