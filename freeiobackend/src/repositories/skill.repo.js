import { pool } from "../config/db.js";

export class SkillRepo {
  static async create(skill) {
    const query = `
      INSERT INTO freelancer_skills (
        freelancer_id, skill_name, proficiency_level, years_experience
      )
      VALUES ($1, $2, $3, $4)
      RETURNING *
    `;

    const values = [
      skill.freelancer_id,
      skill.skill_name,
      skill.proficiency_level,
      skill.years_experience
    ];

    const result = await pool.query(query, values);
    return result.rows[0];
  }

  static async findByFreelancer(freelancer_id) {
    const result = await pool.query(
      `SELECT * FROM freelancer_skills WHERE freelancer_id = $1 ORDER BY is_verified DESC, years_experience DESC`,
      [freelancer_id]
    );
    return result.rows;
  }

  static async findById(skill_id) {
    const result = await pool.query(
      `SELECT * FROM freelancer_skills WHERE skill_id = $1`,
      [skill_id]
    );
    return result.rows[0] || null;
  }

  static async update(skill_id, updates) {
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
    values.push(skill_id);

    const query = `UPDATE freelancer_skills SET ${fields.join(', ')} WHERE skill_id = $${paramIndex} RETURNING *`;
    const result = await pool.query(query, values);
    return result.rows[0];
  }

  static async delete(skill_id) {
    const result = await pool.query(`DELETE FROM freelancer_skills WHERE skill_id = $1 RETURNING *`, [skill_id]);
    return result.rows[0];
  }
}
