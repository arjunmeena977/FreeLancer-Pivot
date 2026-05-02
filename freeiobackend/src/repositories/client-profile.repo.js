import { pool } from "../config/db.js";
import { ClientProfile } from "../models/client-profile.model.js";

export class ClientProfileRepo {
    static async create(profileData) {
        const {
            client_id,
            company_name,
            company_website,
            company_logo,
            industry,
            company_size,
            description,
            location,
            founded_year,
        } = profileData;

        const query = `
      INSERT INTO client_profiles 
      (client_id, company_name, company_website, company_logo, industry, company_size, description, location, founded_year)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING *
    `;

        const values = [
            client_id,
            company_name,
            company_website,
            company_logo,
            industry,
            company_size,
            description,
            location,
            founded_year,
        ];

        const { rows } = await pool.query(query, values);
        return new ClientProfile(rows[0]);
    }

    static async findByClientId(client_id) {
        const query = `SELECT * FROM client_profiles WHERE client_id = $1`;
        const { rows } = await pool.query(query, [client_id]);
        if (rows.length === 0) return null;
        return new ClientProfile(rows[0]);
    }

    static async update(client_id, updateData) {
        // Dynamic update query builder
        const keys = Object.keys(updateData);
        const setClause = keys.map((key, index) => `${key} = $${index + 2}`).join(", ");
        const values = [client_id, ...keys.map((key) => updateData[key])];

        const query = `
      UPDATE client_profiles
      SET ${setClause}, updated_at = CURRENT_TIMESTAMP
      WHERE client_id = $1
      RETURNING *
    `;

        const { rows } = await pool.query(query, values);
        if (rows.length === 0) return null;
        return new ClientProfile(rows[0]);
    }
}
