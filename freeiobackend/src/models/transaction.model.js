export class Transaction {
  constructor({
    transaction_id,
    wallet_id,
    project_id,
    type,
    amount,
    status,
    description,
    reference_id,
    created_at,
    updated_at
  }) {
    this.transaction_id = transaction_id || null;
    this.wallet_id = wallet_id;
    this.project_id = project_id;
    this.type = type;
    this.amount = amount;
    this.status = status || 'pending';
    this.description = description;
    this.reference_id = reference_id;
    this.created_at = created_at;
    this.updated_at = updated_at;
  }

  toDTO() {
    return {
      transaction_id: this.transaction_id,
      wallet_id: this.wallet_id,
      project_id: this.project_id,
      type: this.type,
      amount: parseFloat(this.amount),
      status: this.status,
      description: this.description,
      reference_id: this.reference_id,
      created_at: this.created_at,
      updated_at: this.updated_at
    };
  }
}
