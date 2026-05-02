import { pool } from "../config/db.js";

export class PersonalInfoRepo {
  static async create(payload) {
    const query = `
      INSERT INTO personal_information(
        user_id, professional_title, profile_description,
        languages, portfolio_urls, certifications, education,
        profile_photo, kyc_document
      ) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9)
      RETURNING *;
    `;

    const values = [
      payload.user_id,
      payload.professional_title,
      payload.profile_description,
      payload.languages,                    // Array for text[]
      payload.portfolio_urls,               // Array for text[]
      JSON.stringify(payload.certifications), // JSON string for jsonb
      JSON.stringify(payload.education),      // JSON string for jsonb
      payload.profile_photo,
      payload.kyc_document
    ];

    const result = await pool.query(query, values);
    return result.rows[0];
  }

  static async update(user_id, payload) {
    const query = `
      UPDATE personal_information SET
        professional_title=$1,
        profile_description=$2,
        languages=$3,
        portfolio_urls=$4,
        certifications=$5,
        education=$6,
        profile_photo=$7,
        kyc_document=$8
      WHERE user_id=$9
      RETURNING *;
    `;

    const values = [
      payload.professional_title,
      payload.profile_description,
      payload.languages,                    // Array for text[]
      payload.portfolio_urls,               // Array for text[]
      JSON.stringify(payload.certifications), // JSON string for jsonb
      JSON.stringify(payload.education),      // JSON string for jsonb
      payload.profile_photo,
      payload.kyc_document,
      user_id
    ];

    const result = await pool.query(query, values);
    if (result.rowCount === 0) throw new Error("User not found in personal_info");
    return result.rows[0];
  }
    static async get(user_id) {
    const query = `
      SELECT * FROM personal_information
      WHERE user_id = $1;
    `;
    const result = await pool.query(query, [user_id]);
    if (result.rows.length === 0) throw new Error("Personal info not found");
    return result.rows[0];
  }
}
