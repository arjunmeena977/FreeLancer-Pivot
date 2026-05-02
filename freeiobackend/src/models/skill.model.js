export class FreelancerSkill {
  constructor({
    skill_id,
    freelancer_id,
    skill_name,
    proficiency_level,
    years_experience,
    is_verified,
    created_at,
    updated_at
  }) {
    this.skill_id = skill_id || null;
    this.freelancer_id = freelancer_id;
    this.skill_name = skill_name;
    this.proficiency_level = proficiency_level;
    this.years_experience = years_experience;
    this.is_verified = is_verified || false;
    this.created_at = created_at;
    this.updated_at = updated_at;
  }

  toDTO() {
    return {
      skill_id: this.skill_id,
      freelancer_id: this.freelancer_id,
      skill_name: this.skill_name,
      proficiency_level: this.proficiency_level,
      years_experience: this.years_experience,
      is_verified: this.is_verified,
      created_at: this.created_at,
      updated_at: this.updated_at
    };
  }
}
