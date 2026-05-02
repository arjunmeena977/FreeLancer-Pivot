export class Project {
  constructor({
    project_id,
    client_id,
    freelancer_id,
    title,
    description,
    budget_min,
    budget_max,
    fixed_budget,
    budget_type,
    category,
    subcategory,
    skills_required,
    experience_level,
    project_duration,
    deadline,
    status,
    attachments,
    total_bids,
    hired_at,
    completed_at,
    created_at,
    updated_at
  }) {
    this.project_id = project_id || null;
    this.client_id = client_id;
    this.freelancer_id = freelancer_id || null;
    this.title = title;
    this.description = description;
    this.budget_min = budget_min;
    this.budget_max = budget_max;
    this.fixed_budget = fixed_budget;
    this.budget_type = budget_type;
    this.category = category;
    this.subcategory = subcategory;
    this.skills_required = skills_required || [];
    this.experience_level = experience_level;
    this.project_duration = project_duration;
    this.deadline = deadline;
    this.status = status || 'open';
    this.attachments = attachments || [];
    this.total_bids = total_bids || 0;
    this.hired_at = hired_at;
    this.completed_at = completed_at;
    this.created_at = created_at;
    this.updated_at = updated_at;
  }

  toDTO() {
    return {
      project_id: this.project_id,
      client_id: this.client_id,
      freelancer_id: this.freelancer_id,
      title: this.title,
      description: this.description,
      budget_min: this.budget_min,
      budget_max: this.budget_max,
      fixed_budget: this.fixed_budget,
      budget_type: this.budget_type,
      category: this.category,
      subcategory: this.subcategory,
      skills_required: this.skills_required,
      experience_level: this.experience_level,
      project_duration: this.project_duration,
      deadline: this.deadline,
      status: this.status,
      attachments: this.attachments,
      total_bids: this.total_bids,
      hired_at: this.hired_at,
      completed_at: this.completed_at,
      created_at: this.created_at,
      updated_at: this.updated_at
    };
  }
}
