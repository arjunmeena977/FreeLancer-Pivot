import { pool } from "../config/db.js";

export class DisputeRepo {
  static async create(dispute) {
    const query = `
      INSERT INTO disputes (
        project_id, freelancer_id, client_id, reason, description,
        evidence_files, amount_disputed, status
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *
    `;

    const values = [
      dispute.project_id,
      dispute.freelancer_id,
      dispute.client_id,
      dispute.reason,
      dispute.description,
      dispute.evidence_files || [],
      dispute.amount_disputed,
      dispute.status || 'open'
    ];

    const result = await pool.query(query, values);
    return result.rows[0];
  }

  static async findByFreelancer(freelancer_id) {
    const result = await pool.query(
      `SELECT d.*, 
        p.title as project_title,
        a.user_name as client_name
       FROM disputes d
       LEFT JOIN projects p ON d.project_id = p.project_id
       LEFT JOIN accounts a ON d.client_id = a.user_id
       WHERE d.freelancer_id = $1
       ORDER BY d.created_at DESC`,
      [freelancer_id]
    );
    return result.rows;
  }

  static async findByUser(user_id) {
    const result = await pool.query(
      `SELECT d.*, 
        p.title as project_title,
        a1.user_name as client_name,
        a2.user_name as freelancer_name
       FROM disputes d
       LEFT JOIN projects p ON d.project_id = p.project_id
       LEFT JOIN accounts a1 ON d.client_id = a1.user_id
       LEFT JOIN accounts a2 ON d.freelancer_id = a2.user_id
       WHERE d.freelancer_id = $1 OR d.client_id = $1
       ORDER BY d.created_at DESC`,
      [user_id]
    );
    return result.rows;
  }

  static async findById(dispute_id) {
    const result = await pool.query(
      `SELECT d.*, 
        p.title as project_title,
        a1.user_name as client_name,
        a2.user_name as freelancer_name
       FROM disputes d
       LEFT JOIN projects p ON d.project_id = p.project_id
       LEFT JOIN accounts a1 ON d.client_id = a1.user_id
       LEFT JOIN accounts a2 ON d.freelancer_id = a2.user_id
       WHERE d.dispute_id = $1`,
      [dispute_id]
    );
    return result.rows[0] || null;
  }

  static async update(dispute_id, updates) {
    const fields = [];
    const values = [];
    let paramIndex = 1;

    Object.keys(updates).forEach((key) => {
      if (updates[key] !== undefined) {
        fields.push(`${key} = $${paramIndex}`);
        values.push(updates[key]);
        paramIndex++;
      }
    });

    fields.push(`updated_at = CURRENT_TIMESTAMP`);
    values.push(dispute_id);

    const query = `UPDATE disputes SET ${fields.join(', ')} WHERE dispute_id = $${paramIndex} RETURNING *`;
    const result = await pool.query(query, values);
    return result.rows[0];
  }

  static async addEvidence(dispute_id, evidence_file) {
    const result = await pool.query(
      `UPDATE disputes 
       SET evidence_files = array_append(evidence_files, $1), updated_at = CURRENT_TIMESTAMP
       WHERE dispute_id = $2
       RETURNING *`,
      [evidence_file, dispute_id]
    );
    return result.rows[0];
  }

  static async addEvidenceRecord({ dispute_id, uploader_user_id, file_path, original_name, mime_type, file_size }) {
    const result = await pool.query(
      `INSERT INTO dispute_evidence (
        dispute_id, uploader_user_id, file_path, original_name, mime_type, file_size
      ) VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *`,
      [dispute_id, uploader_user_id, file_path, original_name || null, mime_type || null, file_size || null]
    );
    return result.rows[0];
  }

  static async getEvidenceRecords(dispute_id) {
    const result = await pool.query(
      `SELECT e.*, a.user_name as uploader_name, a.user_email as uploader_email
       FROM dispute_evidence e
       LEFT JOIN accounts a ON e.uploader_user_id = a.user_id
       WHERE e.dispute_id = $1
       ORDER BY e.created_at ASC`,
      [dispute_id]
    );
    return result.rows;
  }

  static async addDecisionLog({
    dispute_id,
    admin_user_id,
    outcome,
    release_to_freelancer,
    refund_to_client,
    decision_note,
    evidence_summary,
    email_sent_client,
    email_sent_freelancer,
    metadata,
  }) {
    const result = await pool.query(
      `INSERT INTO dispute_decisions (
        dispute_id,
        admin_user_id,
        outcome,
        release_to_freelancer,
        refund_to_client,
        decision_note,
        evidence_summary,
        email_sent_client,
        email_sent_freelancer,
        metadata
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
      RETURNING *`,
      [
        dispute_id,
        admin_user_id,
        outcome,
        release_to_freelancer,
        refund_to_client,
        decision_note || null,
        evidence_summary || null,
        !!email_sent_client,
        !!email_sent_freelancer,
        metadata || null,
      ]
    );
    return result.rows[0];
  }

  static async getDecisionLogs(dispute_id) {
    const result = await pool.query(
      `SELECT dd.*, a.user_name as admin_name, a.user_email as admin_email
       FROM dispute_decisions dd
       LEFT JOIN accounts a ON dd.admin_user_id = a.user_id
       WHERE dd.dispute_id = $1
       ORDER BY dd.created_at DESC`,
      [dispute_id]
    );
    return result.rows;
  }
}
