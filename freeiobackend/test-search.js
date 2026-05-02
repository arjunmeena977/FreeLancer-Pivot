import { pool } from "./src/config/db.js";

async function test() {
  try {
    // Check projects columns
    const projCols = await pool.query(
      "SELECT column_name FROM information_schema.columns WHERE table_name = 'projects' ORDER BY ordinal_position"
    );
    console.log("PROJECTS columns:", projCols.rows.map(r => r.column_name).join(", "));

    // Check freelancer_profiles columns
    const fpCols = await pool.query(
      "SELECT column_name FROM information_schema.columns WHERE table_name = 'freelancer_profiles' ORDER BY ordinal_position"
    );
    console.log("\nFREELANCER_PROFILES columns:", fpCols.rows.map(r => r.column_name).join(", "));

    // Try the actual search query
    const likeTerm = "%web development%";
    const searchResult = await pool.query(
      `SELECT p.project_id, p.title, p.description, p.category, p.status, p.created_at
       FROM projects p
       WHERE LOWER(p.title) LIKE $1
          OR LOWER(p.description) LIKE $1
          OR LOWER(p.category) LIKE $1
       LIMIT 5`,
      [likeTerm]
    );
    console.log("\nSearch results:", searchResult.rows.length, "projects found");
    if (searchResult.rows.length > 0) {
      console.log("First result:", JSON.stringify(searchResult.rows[0], null, 2));
    }

    // Check if skills_required column exists and its type
    const skillCol = await pool.query(
      "SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'projects' AND column_name = 'skills_required'"
    );
    console.log("\nskills_required column:", skillCol.rows.length > 0 ? JSON.stringify(skillCol.rows[0]) : "NOT FOUND");

    // Check location column
    const locCol = await pool.query(
      "SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'projects' AND column_name = 'location'"
    );
    console.log("location column:", locCol.rows.length > 0 ? JSON.stringify(locCol.rows[0]) : "NOT FOUND");

  } catch (e) {
    console.error("Error:", e.message);
    console.error("Detail:", e.detail || "none");
  } finally {
    process.exit();
  }
}

test();
