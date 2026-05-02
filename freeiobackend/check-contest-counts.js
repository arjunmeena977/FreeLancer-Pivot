import { pool } from "./src/config/db.js";

async function run() {
  try {
    const contests = await pool.query("SELECT COUNT(*)::int AS count FROM contests");
    const entries = await pool.query("SELECT COUNT(*)::int AS count FROM contest_entries");
    console.log("contests:", contests.rows[0].count);
    console.log("contest_entries:", entries.rows[0].count);
  } catch (error) {
    console.error("Failed to read contest counts:", error.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

run();
