import { pool } from "./src/config/db.js";

async function fixAcceptedBids() {
  try {
    console.log("=== Fixing Accepted Bids ===\n");

    // Find all accepted bids
    const acceptedBidsResult = await pool.query(
      `SELECT b.bid_id, b.project_id, b.freelancer_id, b.status,
              p.title as project_title, p.status as project_status, 
              p.freelancer_id as current_freelancer_id,
              a.user_name as freelancer_name
       FROM bids b
       JOIN projects p ON b.project_id = p.project_id
       JOIN accounts a ON b.freelancer_id = a.user_id
       WHERE b.status = 'accepted'`
    );

    console.log(`Found ${acceptedBidsResult.rows.length} accepted bids\n`);

    if (acceptedBidsResult.rows.length === 0) {
      console.log("No accepted bids found. Nothing to fix.");
      process.exit(0);
    }

    for (const bid of acceptedBidsResult.rows) {
      console.log(`Processing Bid ID: ${bid.bid_id}`);
      console.log(`  Project: ${bid.project_title}`);
      console.log(`  Freelancer: ${bid.freelancer_name}`);
      console.log(`  Current project status: ${bid.project_status}`);
      console.log(`  Current project freelancer_id: ${bid.current_freelancer_id}`);

      // Update the project
      await pool.query(
        `UPDATE projects 
         SET freelancer_id = $1, 
             status = 'in_progress',
             hired_at = CURRENT_TIMESTAMP,
             updated_at = CURRENT_TIMESTAMP
         WHERE project_id = $2`,
        [bid.freelancer_id, bid.project_id]
      );

      console.log(`  ✓ Updated project - assigned to freelancer and set to in_progress\n`);

      // Reject other pending bids for this project
      const otherBidsResult = await pool.query(
        `UPDATE bids 
         SET status = 'rejected', updated_at = CURRENT_TIMESTAMP
         WHERE project_id = $1 AND bid_id != $2 AND status = 'pending'
         RETURNING bid_id`,
        [bid.project_id, bid.bid_id]
      );

      if (otherBidsResult.rows.length > 0) {
        console.log(`  ✓ Rejected ${otherBidsResult.rows.length} other pending bids\n`);
      }
    }

    console.log("\n=== Verification ===\n");

    // Verify the changes
    const verifyResult = await pool.query(
      `SELECT p.project_id, p.title, p.status, p.freelancer_id,
              a.user_name as freelancer_name,
              COUNT(b.bid_id) as total_bids,
              SUM(CASE WHEN b.status = 'accepted' THEN 1 ELSE 0 END) as accepted_bids
       FROM projects p
       LEFT JOIN accounts a ON p.freelancer_id = a.user_id
       LEFT JOIN bids b ON p.project_id = b.project_id
       WHERE p.status = 'in_progress'
       GROUP BY p.project_id, p.title, p.status, p.freelancer_id, a.user_name`
    );

    console.log(`Total active projects (in_progress): ${verifyResult.rows.length}\n`);

    for (const project of verifyResult.rows) {
      console.log(`Project: ${project.title}`);
      console.log(`  Status: ${project.status}`);
      console.log(`  Assigned to: ${project.freelancer_name}`);
      console.log(`  Total bids: ${project.total_bids}`);
      console.log(`  Accepted bids: ${project.accepted_bids}\n`);
    }

    console.log("✓ All accepted bids fixed successfully!");
    process.exit(0);
  } catch (error) {
    console.error("Error fixing accepted bids:", error);
    process.exit(1);
  }
}

fixAcceptedBids();
