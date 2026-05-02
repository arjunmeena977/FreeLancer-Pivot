export class FreelancerLanguage {
  constructor({
    lang_id,
    freelancer_id,
    language_name,
    proficiency_level,
    created_at,
    updated_at
  }) {
    this.lang_id = lang_id || null;
    this.freelancer_id = freelancer_id;
    this.language_name = language_name;
    this.proficiency_level = proficiency_level;
    this.created_at = created_at;
    this.updated_at = updated_at;
  }

  toDTO() {
    return {
      lang_id: this.lang_id,
      freelancer_id: this.freelancer_id,
      language_name: this.language_name,
      proficiency_level: this.proficiency_level,
      created_at: this.created_at,
      updated_at: this.updated_at
    };
  }
}
