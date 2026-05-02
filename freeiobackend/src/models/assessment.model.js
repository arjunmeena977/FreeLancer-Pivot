export class SkillAssessment {
  constructor({
    assessment_id,
    skill_name,
    description,
    duration_minutes,
    total_questions,
    passing_score,
    difficulty_level,
    is_active,
    created_at,
    updated_at
  }) {
    this.assessment_id = assessment_id || null;
    this.skill_name = skill_name;
    this.description = description;
    this.duration_minutes = duration_minutes;
    this.total_questions = total_questions;
    this.passing_score = passing_score;
    this.difficulty_level = difficulty_level;
    this.is_active = is_active !== false;
    this.created_at = created_at;
    this.updated_at = updated_at;
  }

  toDTO() {
    return {
      assessment_id: this.assessment_id,
      skill_name: this.skill_name,
      description: this.description,
      duration_minutes: this.duration_minutes,
      total_questions: this.total_questions,
      passing_score: this.passing_score,
      difficulty_level: this.difficulty_level,
      is_active: this.is_active,
      created_at: this.created_at,
      updated_at: this.updated_at
    };
  }
}

export class AssessmentAttempt {
  constructor({
    attempt_id,
    assessment_id,
    freelancer_id,
    score,
    percentage,
    status,
    answers,
    started_at,
    completed_at,
    certificate_url,
    created_at,
    updated_at
  }) {
    this.attempt_id = attempt_id || null;
    this.assessment_id = assessment_id;
    this.freelancer_id = freelancer_id;
    this.score = score;
    this.percentage = percentage;
    this.status = status || 'in_progress';
    this.answers = answers;
    this.started_at = started_at;
    this.completed_at = completed_at;
    this.certificate_url = certificate_url;
    this.created_at = created_at;
    this.updated_at = updated_at;
  }

  toDTO() {
    return {
      attempt_id: this.attempt_id,
      assessment_id: this.assessment_id,
      freelancer_id: this.freelancer_id,
      score: this.score,
      percentage: this.percentage ? parseFloat(this.percentage) : null,
      status: this.status,
      answers: this.answers,
      started_at: this.started_at,
      completed_at: this.completed_at,
      certificate_url: this.certificate_url,
      created_at: this.created_at,
      updated_at: this.updated_at
    };
  }
}
