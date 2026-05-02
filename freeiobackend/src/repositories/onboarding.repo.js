import { pool } from "../config/db.js";

export class OnboardingRepo {
  // ============================
  // SKILLS MANAGEMENT
  // ============================

  static async addSkills(freelancerId, skills) {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      // Delete existing skills for this freelancer first
      await client.query(
        `DELETE FROM freelancer_skills WHERE freelancer_id = $1`,
        [freelancerId]
      );

      const insertedSkills = [];
      for (const skill of skills) {
        const result = await client.query(
          `INSERT INTO freelancer_skills (freelancer_id, skill_name, proficiency_level, years_experience)
           VALUES ($1, $2, $3, $4)
           RETURNING *`,
          [freelancerId, skill.skill_name, skill.proficiency_level || 'intermediate', skill.years_experience || 0]
        );
        insertedSkills.push(result.rows[0]);
      }

      await client.query('COMMIT');
      return insertedSkills;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  static async getSkills(freelancerId) {
    const result = await pool.query(
      `SELECT * FROM freelancer_skills WHERE freelancer_id = $1 ORDER BY created_at ASC`,
      [freelancerId]
    );
    return result.rows;
  }

  // ============================
  // SOCIAL PROFILES
  // ============================

  static async connectSocialProfile(userId, platform, profileUrl, profileId) {
    const result = await pool.query(
      `INSERT INTO social_profiles (user_id, platform, profile_url, profile_id)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (user_id, platform) 
       DO UPDATE SET 
         profile_url = EXCLUDED.profile_url,
         profile_id = EXCLUDED.profile_id,
         updated_at = CURRENT_TIMESTAMP
       RETURNING *`,
      [userId, platform, profileUrl, profileId]
    );
    return result.rows[0];
  }

  static async getSocialProfiles(userId) {
    const result = await pool.query(
      `SELECT * FROM social_profiles WHERE user_id = $1 ORDER BY created_at ASC`,
      [userId]
    );
    return result.rows;
  }

  // ============================
  // PROFILE PHOTO & DETAILS
  // ============================

  static async updateProfilePhoto(freelancerId, photoUrl) {
    // Fallback to user_profile_images if accounts table update fails or as primary if we can't alter accounts
    try {
      const result = await pool.query(
        `UPDATE accounts 
           SET profile_picture = $1, updated_at = CURRENT_TIMESTAMP
           WHERE user_id = $2
           RETURNING user_id, profile_picture`,
        [photoUrl, freelancerId]
      );
      return result.rows[0];
    } catch (err) {
      // If updating accounts fails (likely due to missing column), use the fallback table
      const result = await pool.query(
        `INSERT INTO user_profile_images (user_id, profile_picture)
           VALUES ($1, $2)
           ON CONFLICT (user_id) 
           DO UPDATE SET profile_picture = EXCLUDED.profile_picture, updated_at = CURRENT_TIMESTAMP
           RETURNING user_id, profile_picture`,
        [freelancerId, photoUrl]
      );
      return result.rows[0];
    }
  }

  static async updateProfileDetails(freelancerId, data) {
    const { title, bio, slug, meta_title, meta_description } = data;
    const result = await pool.query(
      `UPDATE freelancer_profiles 
       SET title = $1, bio = $2, slug = $3, meta_title = $4, meta_description = $5,
           updated_date = CURRENT_TIMESTAMP
       WHERE freelancer_id = $6
       RETURNING *`,
      [title, bio, slug, meta_title, meta_description, freelancerId]
    );
    return result.rows[0];
  }

  static async updateUserName(userId, firstName, lastName) {
    const result = await pool.query(
      `UPDATE accounts 
       SET first_name = $1, last_name = $2
       WHERE user_id = $3
       RETURNING user_id, user_name, user_email, first_name, last_name, user_type`,
      [firstName, lastName, userId]
    );
    return result.rows[0];
  }

  // ============================
  // LANGUAGES
  // ============================

  static async addLanguages(freelancerId, languages) {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      // Delete existing languages for this freelancer first
      await client.query(
        `DELETE FROM freelancer_languages WHERE freelancer_id = $1`,
        [freelancerId]
      );

      const insertedLanguages = [];
      for (const lang of languages) {
        const result = await client.query(
          `INSERT INTO freelancer_languages (freelancer_id, language_name, proficiency_level)
         VALUES ($1, $2, $3)
         RETURNING *`,
          [freelancerId, lang.language_name, lang.proficiency_level || 'conversational']
        );
        insertedLanguages.push(result.rows[0]);
      }

      await client.query('COMMIT');
      return insertedLanguages;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  static async getLanguages(freelancerId) {
    const result = await pool.query(
      `SELECT * FROM freelancer_languages WHERE freelancer_id = $1 ORDER BY created_at ASC`,
      [freelancerId]
    );
    return result.rows;
  }

  // ============================
  // DATE OF BIRTH
  // ============================

  static async addDateOfBirth(userId, dateOfBirth) {
    // Calculate age
    const birthDate = new Date(dateOfBirth);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }

    const result = await pool.query(
      `INSERT INTO user_dob (user_id, date_of_birth, age, is_age_verified)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (user_id) 
       DO UPDATE SET 
         date_of_birth = EXCLUDED.date_of_birth,
         age = EXCLUDED.age,
         is_age_verified = EXCLUDED.is_age_verified,
         updated_at = CURRENT_TIMESTAMP
       RETURNING *`,
      [userId, dateOfBirth, age, age >= 16]
    );
    return result.rows[0];
  }

  static async getDateOfBirth(userId) {
    const result = await pool.query(
      `SELECT * FROM user_dob WHERE user_id = $1`,
      [userId]
    );
    return result.rows[0];
  }

  // ============================
  // EMAIL VERIFICATION
  // ============================

  static async createEmailVerification(userId, email, code, expiresAt) {
    const result = await pool.query(
      `INSERT INTO email_verifications (user_id, email, verification_code, expires_at)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [userId, email, code, expiresAt]
    );
    return result.rows[0];
  }

  static async verifyEmailCode(userId, code) {
    const result = await pool.query(
      `UPDATE email_verifications 
       SET is_verified = true, 
           verified_at = CURRENT_TIMESTAMP,
           updated_at = CURRENT_TIMESTAMP
       WHERE user_id = $1 
         AND verification_code = $2 
         AND is_verified = false
         AND expires_at > CURRENT_TIMESTAMP
       RETURNING *`,
      [userId, code]
    );
    return result.rows[0];
  }

  static async incrementVerificationAttempts(userId) {
    const result = await pool.query(
      `UPDATE email_verifications 
       SET attempts = attempts + 1,
           last_attempt_at = CURRENT_TIMESTAMP,
           updated_at = CURRENT_TIMESTAMP
       WHERE user_id = $1 
         AND is_verified = false
       RETURNING *`,
      [userId]
    );
    return result.rows[0];
  }

  static async getLatestVerification(userId) {
    const result = await pool.query(
      `SELECT * FROM email_verifications 
       WHERE user_id = $1 
       ORDER BY created_at DESC 
       LIMIT 1`,
      [userId]
    );
    return result.rows[0];
  }

  // ============================
  // PAYMENT METHODS
  // ============================

  static async addPaymentMethod(userId, methodType, accountDetails) {
    const result = await pool.query(
      `INSERT INTO payment_methods (user_id, method_type, account_details, is_primary)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [userId, methodType, accountDetails, false]
    );
    return result.rows[0];
  }

  static async verifyPaymentMethod(paymentMethodId) {
    const result = await pool.query(
      `UPDATE payment_methods 
       SET is_verified = true, 
           status = 'verified',
           verified_at = CURRENT_TIMESTAMP,
           updated_at = CURRENT_TIMESTAMP
       WHERE payment_method_id = $1
       RETURNING *`,
      [paymentMethodId]
    );
    return result.rows[0];
  }

  static async getPaymentMethods(userId) {
    const result = await pool.query(
      `SELECT * FROM payment_methods WHERE user_id = $1 ORDER BY is_primary DESC, created_at ASC`,
      [userId]
    );
    return result.rows;
  }

  // ============================
  // MEMBERSHIP
  // ============================

  static async createSubscription(freelancerId, planData) {
    const { planName, planType, price, billingCycle, bidCredits, features, startDate, endDate } = planData;

    const result = await pool.query(
      `INSERT INTO subscriptions 
        (freelancer_id, plan_name, plan_type, price, billing_cycle, bid_credits, features, start_date, end_date, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'active')
       RETURNING *`,
      [freelancerId, planName, planType, price, billingCycle, bidCredits, features, startDate, endDate]
    );
    return result.rows[0];
  }

  static async getActiveSubscription(freelancerId) {
    const result = await pool.query(
      `SELECT * FROM subscriptions 
       WHERE freelancer_id = $1 
         AND status = 'active' 
         AND end_date > CURRENT_TIMESTAMP
       ORDER BY created_at DESC 
       LIMIT 1`,
      [freelancerId]
    );
    return result.rows[0];
  }

  // ============================
  // WORK EXPERIENCE
  // ============================

  static async addWorkExperience(freelancerId, experiences) {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      const insertedExperiences = [];
      for (let i = 0; i < experiences.length; i++) {
        const exp = experiences[i];
        const result = await client.query(
          `INSERT INTO work_experience 
            (freelancer_id, company_name, job_title, location, start_date, end_date, is_current, description, skills_used, order_index)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
           RETURNING *`,
          [
            freelancerId,
            exp.company_name,
            exp.job_title,
            exp.location || null,
            exp.start_date,
            exp.end_date || null,
            exp.is_current || false,
            exp.description || null,
            exp.skills_used || [],
            i
          ]
        );
        insertedExperiences.push(result.rows[0]);
      }

      await client.query('COMMIT');
      return insertedExperiences;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  static async getWorkExperience(freelancerId) {
    const result = await pool.query(
      `SELECT * FROM work_experience 
       WHERE freelancer_id = $1 
       ORDER BY order_index ASC, start_date DESC`,
      [freelancerId]
    );
    return result.rows;
  }

  // ============================
  // PROFESSIONAL REFERENCES
  // ============================

  static async addReference(freelancerId, referenceData) {
    const { reference_email, personal_message } = referenceData;
    const verificationCode = Math.random().toString(36).substring(2, 15);

    const result = await pool.query(
      `INSERT INTO professional_references 
        (freelancer_id, reference_email, personal_message, verification_code, status, invitation_sent_at)
       VALUES ($1, $2, $3, $4, 'sent', CURRENT_TIMESTAMP)
       RETURNING *`,
      [freelancerId, reference_email, personal_message, verificationCode]
    );
    return result.rows[0];
  }

  static async getReferences(freelancerId) {
    const result = await pool.query(
      `SELECT * FROM professional_references 
       WHERE freelancer_id = $1 
       ORDER BY created_at DESC`,
      [freelancerId]
    );
    return result.rows;
  }

  // ============================
  // ONBOARDING PROGRESS
  // ============================

  static async createOnboardingProgress(userId) {
    const result = await pool.query(
      `INSERT INTO onboarding_progress (user_id, current_step, total_steps)
       VALUES ($1, 1, 13)
       ON CONFLICT (user_id) DO NOTHING
       RETURNING *`,
      [userId]
    );
    return result.rows[0];
  }

  static async updateOnboardingStep(userId, stepData) {
    const fields = Object.keys(stepData);
    const updates = fields.map((key, index) => `${key} = EXCLUDED.${key}`);

    // Add timestamp updates
    updates.push(`last_activity_at = CURRENT_TIMESTAMP`);
    updates.push(`updated_at = CURRENT_TIMESTAMP`);

    const columns = ['user_id', ...fields, 'total_steps'];
    const values = [userId, ...Object.values(stepData), 11]; // Default total_steps to 11
    const placeholders = columns.map((_, index) => `$${index + 1}`);

    const query = `
      INSERT INTO onboarding_progress (${columns.join(', ')})
      VALUES (${placeholders.join(', ')})
      ON CONFLICT (user_id) DO UPDATE SET
        ${updates.join(', ')}
      RETURNING *
    `;

    const result = await pool.query(query, values);
    return result.rows[0];
  }

  static async getOnboardingProgress(userId) {
    const result = await pool.query(
      `SELECT * FROM onboarding_progress WHERE user_id = $1`,
      [userId]
    );
    return result.rows[0];
  }

  static async completeOnboarding(userId) {
    const result = await pool.query(
      `UPDATE onboarding_progress 
       SET onboarding_completed = true,
           completed_at = CURRENT_TIMESTAMP,
           current_step = total_steps,
           updated_at = CURRENT_TIMESTAMP
       WHERE user_id = $1
       RETURNING *`,
      [userId]
    );
    return result.rows[0];
  }
}
