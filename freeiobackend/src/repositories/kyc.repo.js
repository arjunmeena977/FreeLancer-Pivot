import { pool } from "../config/db.js";

export class KYCRepo {
  static async create(kyc) {
    const query = `
      INSERT INTO kyc_verifications (
        freelancer_id, id_type, id_number, id_front_image, id_back_image,
        selfie_image, video_url, status
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *
    `;

    const values = [
      kyc.freelancer_id,
      kyc.id_type,
      kyc.id_number,
      kyc.id_front_image,
      kyc.id_back_image,
      kyc.selfie_image,
      kyc.video_url,
      kyc.status || 'pending'
    ];

    const result = await pool.query(query, values);
    return result.rows[0];
  }

  static async findByFreelancer(freelancer_id) {
    const result = await pool.query(
      `SELECT * FROM kyc_verifications WHERE freelancer_id = $1`,
      [freelancer_id]
    );
    return result.rows[0] || null;
  }

  static async update(kyc_id, updates) {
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
    values.push(kyc_id);

    const query = `UPDATE kyc_verifications SET ${fields.join(', ')} WHERE kyc_id = $${paramIndex} RETURNING *`;
    const result = await pool.query(query, values);
    return result.rows[0];
  }

  static async updateByFreelancer(freelancer_id, updates) {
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
    values.push(freelancer_id);

    const query = `UPDATE kyc_verifications SET ${fields.join(', ')} WHERE freelancer_id = $${paramIndex} RETURNING *`;
    const result = await pool.query(query, values);
    return result.rows[0];
  }
}
