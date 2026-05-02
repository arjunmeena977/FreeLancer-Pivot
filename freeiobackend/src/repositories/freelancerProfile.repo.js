import { pool } from "../config/db.js";

export class FreelancerProfileRepo {
  static async create(profile) {
    const query = `
      INSERT INTO freelancer_profiles (
        freelancer_id, title, bio, hourly_rate, availability, profile_image,
        location, phone, website, linkedin_url, github_url, portfolio_url, years_of_experience
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
      RETURNING *
    `;

    const values = [
      profile.freelancer_id,
      profile.title,
      profile.bio,
      profile.hourly_rate,
      profile.availability,
      profile.profile_image,
      profile.location,
      profile.phone,
      profile.website,
      profile.linkedin_url,
      profile.github_url,
      profile.portfolio_url,
      profile.years_of_experience
    ];

    const result = await pool.query(query, values);
    return result.rows[0];
  }

  static async findByFreelancer(freelancer_id) {
    const result = await pool.query(
      `SELECT 
        fp.*, 
        a.user_id as freelancer_id,
        a.user_name, a.user_email, a.first_name, a.last_name
       FROM accounts a
       LEFT JOIN freelancer_profiles fp ON a.user_id = fp.freelancer_id
       WHERE a.user_id = $1`,
      [freelancer_id]
    );
    return result.rows[0] || null;
  }

  static async update(freelancer_id, updates) {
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

    fields.push(`updated_date = CURRENT_TIMESTAMP`);
    values.push(freelancer_id);

    const query = `UPDATE freelancer_profiles SET ${fields.join(', ')} WHERE freelancer_id = $${paramIndex} RETURNING *`;
    const result = await pool.query(query, values);
    return result.rows[0];
  }

  static async getOrCreate(freelancer_id) {
    let profile = await this.findByFreelancer(freelancer_id);
    if (!profile) {
      profile = await this.create({ freelancer_id });
    }
    return profile;
  }

  static async incrementViews(freelancer_id) {
    const result = await pool.query(
      `UPDATE freelancer_profiles SET profile_views = profile_views + 1 WHERE freelancer_id = $1 RETURNING profile_views`,
      [freelancer_id]
    );
    return result.rows[0];
  }

  static async findPublicForSitemap() {
    const result = await pool.query(
      `SELECT fp.freelancer_id, fp.slug, fp.updated_at, a.user_name
       FROM freelancer_profiles fp
       INNER JOIN accounts a ON a.user_id = fp.freelancer_id
       WHERE fp.slug IS NOT NULL`
    );
    return result.rows;
  }
}
