import { pool } from "../config/db.js";

export class LanguageRepo {
  static async create(language) {
    const validProficiencyLevels = ['basic', 'conversational', 'fluent', 'native'];
    const proficiency = language.proficiency || language.proficiency_level || 'conversational';
    
    if (!validProficiencyLevels.includes(proficiency)) {
      throw new Error(`Invalid proficiency level. Must be one of: ${validProficiencyLevels.join(', ')}`);
    }

    const query = `
      INSERT INTO freelancer_languages (freelancer_id, language_name, proficiency_level)
      VALUES ($1, $2, $3)
      RETURNING *
    `;

    const values = [
      language.user_id || language.freelancer_id,
      language.language_name,
      proficiency
    ];

    const result = await pool.query(query, values);
    return result.rows[0];
  }

  static async findByFreelancer(freelancer_id) {
    const result = await pool.query(
      `SELECT * FROM freelancer_languages WHERE freelancer_id = $1 ORDER BY created_at DESC`,
      [freelancer_id]
    );
    return result.rows;
  }

  static async findById(lang_id) {
    const result = await pool.query(
      `SELECT * FROM freelancer_languages WHERE lang_id = $1`,
      [lang_id]
    );
    return result.rows[0] || null;
  }

  static async update(lang_id, updates) {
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
    values.push(lang_id);

    const query = `UPDATE freelancer_languages SET ${fields.join(', ')} WHERE lang_id = $${paramIndex} RETURNING *`;
    const result = await pool.query(query, values);
    return result.rows[0];
  }

  static async delete(lang_id) {
    const result = await pool.query(`DELETE FROM freelancer_languages WHERE lang_id = $1 RETURNING *`, [lang_id]);
    return result.rows[0];
  }
}
