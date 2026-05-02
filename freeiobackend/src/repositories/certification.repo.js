import { pool } from "../config/db.js";

export class CertificationRepo {
  static async create(cert) {
    const query = `
      INSERT INTO certifications (
        freelancer_id, title, issuing_organization, issue_date, expiry_date,
        credential_id, credential_url, certificate_file
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *
    `;

    const values = [
      cert.freelancer_id,
      cert.title,
      cert.issuing_organization,
      cert.issue_date,
      cert.expiry_date,
      cert.credential_id,
      cert.credential_url,
      cert.certificate_file
    ];

    const result = await pool.query(query, values);
    return result.rows[0];
  }

  static async findByFreelancer(freelancer_id) {
    const result = await pool.query(
      `SELECT * FROM certifications WHERE freelancer_id = $1 ORDER BY issue_date DESC`,
      [freelancer_id]
    );
    return result.rows;
  }

  static async findById(cert_id) {
    const result = await pool.query(
      `SELECT * FROM certifications WHERE cert_id = $1`,
      [cert_id]
    );
    return result.rows[0] || null;
  }

  static async update(cert_id, updates) {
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
    values.push(cert_id);

    const query = `UPDATE certifications SET ${fields.join(', ')} WHERE cert_id = $${paramIndex} RETURNING *`;
    const result = await pool.query(query, values);
    return result.rows[0];
  }

  static async delete(cert_id) {
    const result = await pool.query(`DELETE FROM certifications WHERE cert_id = $1 RETURNING *`, [cert_id]);
    return result.rows[0];
  }
}
