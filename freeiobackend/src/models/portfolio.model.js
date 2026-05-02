export class Portfolio {
  constructor({
    portfolio_id,
    freelancer_id,
    title,
    description,
    images,
    project_link,
    skills_used,
    completion_date,
    is_featured,
    views,
    created_at,
    updated_at
  }) {
    this.portfolio_id = portfolio_id || null;
    this.freelancer_id = freelancer_id;
    this.title = title;
    this.description = description;
    this.images = images || [];
    this.project_link = project_link;
    this.skills_used = skills_used || [];
    this.completion_date = completion_date;
    this.is_featured = is_featured || false;
    this.views = views || 0;
    this.created_at = created_at;
    this.updated_at = updated_at;
  }

  toDTO() {
    return {
      portfolio_id: this.portfolio_id,
      freelancer_id: this.freelancer_id,
      title: this.title,
      description: this.description,
      images: this.images,
      project_link: this.project_link,
      skills_used: this.skills_used,
      completion_date: this.completion_date,
      is_featured: this.is_featured,
      views: this.views,
      created_at: this.created_at,
      updated_at: this.updated_at
    };
  }
}
