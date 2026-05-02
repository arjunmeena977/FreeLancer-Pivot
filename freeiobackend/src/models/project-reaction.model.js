export class ProjectReaction {
  constructor({
    reaction_id,
    project_id,
    user_id,
    reaction_type,
    created_at,
    updated_at
  }) {
    this.reaction_id = reaction_id || null;
    this.project_id = project_id;
    this.user_id = user_id;
    this.reaction_type = reaction_type; // 'like' or 'dislike'
    this.created_at = created_at;
    this.updated_at = updated_at;
  }

  toDTO() {
    return {
      reaction_id: this.reaction_id,
      project_id: this.project_id,
      user_id: this.user_id,
      reaction_type: this.reaction_type,
      created_at: this.created_at,
      updated_at: this.updated_at
    };
  }
}
