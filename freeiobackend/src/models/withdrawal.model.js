export class Withdrawal {
  constructor({
    withdrawal_id,
    freelancer_id,
    amount,
    payment_method,
    payment_details,
    status,
    transaction_id,
    requested_at,
    processed_at,
    notes,
    created_at,
    updated_at
  }) {
    this.withdrawal_id = withdrawal_id || null;
    this.freelancer_id = freelancer_id;
    this.amount = amount;
    this.payment_method = payment_method;
    this.payment_details = payment_details;
    this.status = status || 'pending';
    this.transaction_id = transaction_id;
    this.requested_at = requested_at;
    this.processed_at = processed_at;
    this.notes = notes;
    this.created_at = created_at;
    this.updated_at = updated_at;
  }

  toDTO() {
    return {
      withdrawal_id: this.withdrawal_id,
      freelancer_id: this.freelancer_id,
      amount: parseFloat(this.amount),
      payment_method: this.payment_method,
      payment_details: this.payment_details,
      status: this.status,
      transaction_id: this.transaction_id,
      requested_at: this.requested_at,
      processed_at: this.processed_at,
      notes: this.notes,
      created_at: this.created_at,
      updated_at: this.updated_at
    };
  }
}
