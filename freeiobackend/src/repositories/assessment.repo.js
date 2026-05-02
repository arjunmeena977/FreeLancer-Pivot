import { pool } from "../config/db.js";

export class AssessmentRepo {
  static #assessmentAttemptsEnsured = false;

  static async #ensureAssessmentAttemptsTable() {
    if (this.#assessmentAttemptsEnsured) return;

    await pool.query(`
      CREATE TABLE IF NOT EXISTS assessment_attempts (
        attempt_id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
        assessment_id uuid REFERENCES skill_assessments(assessment_id) ON DELETE CASCADE,
        freelancer_id uuid REFERENCES accounts(user_id) ON DELETE CASCADE,
        score INTEGER,
        percentage DECIMAL(5, 2),
        status VARCHAR(50) CHECK (status IN ('in_progress', 'completed', 'passed', 'failed')) DEFAULT 'in_progress',
        answers JSONB,
        started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        completed_at TIMESTAMP,
        certificate_url VARCHAR(500),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await pool.query(
      `CREATE INDEX IF NOT EXISTS idx_assessment_attempts_freelancer_id ON assessment_attempts(freelancer_id)`
    );
    await pool.query(
      `CREATE INDEX IF NOT EXISTS idx_assessment_attempts_assessment_id ON assessment_attempts(assessment_id)`
    );

    this.#assessmentAttemptsEnsured = true;
  }

  static async findAllAssessments() {
    const result = await pool.query(
      `SELECT * FROM skill_assessments WHERE is_active = true ORDER BY skill_name`
    );
    return result.rows;
  }

  static async findAssessmentById(assessment_id) {
    const result = await pool.query(
      `SELECT * FROM skill_assessments WHERE assessment_id = $1`,
      [assessment_id]
    );
    return result.rows[0] || null;
  }

  static async createAttempt(attempt) {
    await this.#ensureAssessmentAttemptsTable();

    const query = `
      INSERT INTO assessment_attempts (
        assessment_id, freelancer_id, status, answers
      )
      VALUES ($1, $2, $3, $4)
      RETURNING *
    `;

    const values = [
      attempt.assessment_id,
      attempt.freelancer_id,
      attempt.status || 'in_progress',
      attempt.answers || {}
    ];

    const result = await pool.query(query, values);
    return result.rows[0];
  }

  static async findAttemptsByFreelancer(freelancer_id) {
    await this.#ensureAssessmentAttemptsTable();

    const result = await pool.query(
      `SELECT aa.*, sa.skill_name, sa.total_questions, sa.passing_score
       FROM assessment_attempts aa
       LEFT JOIN skill_assessments sa ON aa.assessment_id = sa.assessment_id
       WHERE aa.freelancer_id = $1
       ORDER BY aa.started_at DESC`,
      [freelancer_id]
    );
    return result.rows;
  }

  static async findAttemptById(attempt_id) {
    await this.#ensureAssessmentAttemptsTable();

    const result = await pool.query(
      `SELECT aa.*, sa.skill_name, sa.total_questions, sa.passing_score
       FROM assessment_attempts aa
       LEFT JOIN skill_assessments sa ON aa.assessment_id = sa.assessment_id
       WHERE aa.attempt_id = $1`,
      [attempt_id]
    );
    return result.rows[0] || null;
  }

  static async updateAttempt(attempt_id, updates) {
    await this.#ensureAssessmentAttemptsTable();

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
    values.push(attempt_id);

    const query = `UPDATE assessment_attempts SET ${fields.join(', ')} WHERE attempt_id = $${paramIndex} RETURNING *`;
    const result = await pool.query(query, values);
    return result.rows[0];
  }

  static async findCompletedByFreelancer(freelancer_id) {
    await this.#ensureAssessmentAttemptsTable();

    const result = await pool.query(
      `SELECT
         aa.attempt_id,
         aa.assessment_id,
         aa.freelancer_id,
         aa.score,
         aa.percentage,
         aa.status,
         aa.started_at,
         aa.completed_at,
         aa.certificate_url,
         aa.created_at,
         aa.updated_at,
         sa.skill_name
       FROM assessment_attempts aa
       LEFT JOIN skill_assessments sa ON aa.assessment_id = sa.assessment_id
       WHERE aa.freelancer_id = $1 AND aa.status IN ('passed', 'failed')
       ORDER BY aa.completed_at DESC`,
      [freelancer_id]
    );
    return result.rows;
  }
}
