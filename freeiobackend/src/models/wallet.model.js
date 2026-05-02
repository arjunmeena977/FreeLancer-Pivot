export class Wallet {
  constructor({
    wallet_id,
    freelancer_id,
    available_balance,
    pending_balance,
    held_balance,
    total_earned,
    total_withdrawn,
    currency,
    created_at,
    updated_at
  }) {
    this.wallet_id = wallet_id || null;
    this.freelancer_id = freelancer_id;
    this.available_balance = available_balance || 0;
    this.pending_balance = pending_balance || 0;
    this.held_balance = held_balance || 0;
    this.total_earned = total_earned || 0;
    this.total_withdrawn = total_withdrawn || 0;
    this.currency = currency || 'USD';
    this.created_at = created_at;
    this.updated_at = updated_at;
  }

  toDTO() {
    return {
      wallet_id: this.wallet_id,
      freelancer_id: this.freelancer_id,
      available_balance: parseFloat(this.available_balance),
      pending_balance: parseFloat(this.pending_balance),
      held_balance: parseFloat(this.held_balance),
      total_earned: parseFloat(this.total_earned),
      total_withdrawn: parseFloat(this.total_withdrawn),
      currency: this.currency,
      created_at: this.created_at,
      updated_at: this.updated_at
    };
  }
}
