import { ContestRepo } from "./src/repositories/contest.repo.js";
import { pool } from "./src/config/db.js";

async function run() {
  try {
    const result = await ContestRepo.seedDummyEntries({ contestCount: 3, entriesPerContest: 2 });
    console.log("✅ Contest seed result:", result);
  } catch (error) {
    console.error("❌ Failed to seed contest dummy entries:", error.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

run();
