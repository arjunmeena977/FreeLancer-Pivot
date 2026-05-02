export class Milestone {
  constructor({
    milestone_id,
    project_id,
    title,
    description,
    amount,
    due_date,
    status,
    completion_date,
    approval_date,
    order_index,
    created_at,
    updated_at
  }) {
    this.milestone_id = milestone_id || null;
    this.project_id = project_id;
    this.title = title;
    this.description = description;
    this.amount = amount;
    this.due_date = due_date;
    this.status = status || 'pending';
    this.completion_date = completion_date;
    this.approval_date = approval_date;
    this.order_index = order_index;
    this.created_at = created_at;
    this.updated_at = updated_at;
  }

  toDTO() {
    return {
      milestone_id: this.milestone_id,
      project_id: this.project_id,
      title: this.title,
      description: this.description,
      amount: this.amount,
      due_date: this.due_date,
      status: this.status,
      completion_date: this.completion_date,
      approval_date: this.approval_date,
      order_index: this.order_index,
      created_at: this.created_at,
      updated_at: this.updated_at
    };
  }
}
