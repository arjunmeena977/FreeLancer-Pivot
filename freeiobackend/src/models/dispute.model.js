export class Dispute {
  constructor({
    dispute_id,
    project_id,
    freelancer_id,
    client_id,
    reason,
    description,
    evidence_files,
    status,
    resolution,
    resolved_in_favor_of,
    amount_disputed,
    decision_outcome,
    release_to_freelancer,
    refund_to_client,
    resolved_by_admin_id,
    decision_notes,
    created_at,
    resolved_at,
    updated_at
  }) {
    this.dispute_id = dispute_id || null;
    this.project_id = project_id;
    this.freelancer_id = freelancer_id;
    this.client_id = client_id;
    this.reason = reason;
    this.description = description;
    this.evidence_files = evidence_files || [];
    this.status = status || 'open';
    this.resolution = resolution;
    this.resolved_in_favor_of = resolved_in_favor_of;
    this.amount_disputed = amount_disputed;
    this.decision_outcome = decision_outcome || null;
    this.release_to_freelancer = release_to_freelancer || 0;
    this.refund_to_client = refund_to_client || 0;
    this.resolved_by_admin_id = resolved_by_admin_id || null;
    this.decision_notes = decision_notes || null;
    this.created_at = created_at;
    this.resolved_at = resolved_at;
    this.updated_at = updated_at;
  }

  toDTO() {
    return {
      dispute_id: this.dispute_id,
      project_id: this.project_id,
      freelancer_id: this.freelancer_id,
      client_id: this.client_id,
      reason: this.reason,
      description: this.description,
      evidence_files: this.evidence_files,
      status: this.status,
      resolution: this.resolution,
      resolved_in_favor_of: this.resolved_in_favor_of,
      amount_disputed: this.amount_disputed ? parseFloat(this.amount_disputed) : null,
      decision_outcome: this.decision_outcome,
      release_to_freelancer: parseFloat(this.release_to_freelancer || 0),
      refund_to_client: parseFloat(this.refund_to_client || 0),
      resolved_by_admin_id: this.resolved_by_admin_id,
      decision_notes: this.decision_notes,
      created_at: this.created_at,
      resolved_at: this.resolved_at,
      updated_at: this.updated_at
    };
  }
}
