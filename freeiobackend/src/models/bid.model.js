export class Bid {
  constructor({
    bid_id,
    project_id,
    freelancer_id,
    amount,
    proposal,
    delivery_time,
    status,
    cover_letter,
    attachments,
    created_at,
    updated_at
  }) {
    this.bid_id = bid_id || null;
    this.project_id = project_id;
    this.freelancer_id = freelancer_id;
    this.amount = amount;
    this.proposal = proposal;
    this.delivery_time = delivery_time;
    this.status = status || 'pending';
    this.cover_letter = cover_letter;
    this.attachments = attachments || [];
    this.created_at = created_at;
    this.updated_at = updated_at;
  }

  toDTO() {
    return {
      bid_id: this.bid_id,
      project_id: this.project_id,
      freelancer_id: this.freelancer_id,
      amount: this.amount,
      proposal: this.proposal,
      delivery_time: this.delivery_time,
      status: this.status,
      cover_letter: this.cover_letter,
      attachments: this.attachments,
      created_at: this.created_at,
      updated_at: this.updated_at
    };
  }
}
