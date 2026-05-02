export class Subscription {
  constructor({
    subscription_id,
    freelancer_id,
    plan_name,
    plan_type,
    price,
    billing_cycle,
    bid_credits,
    used_bid_credits,
    features,
    start_date,
    end_date,
    auto_renew,
    status,
    payment_method,
    last_payment_date,
    next_billing_date,
    created_at,
    updated_at
  }) {
    this.subscription_id = subscription_id || null;
    this.freelancer_id = freelancer_id;
    this.plan_name = plan_name;
    this.plan_type = plan_type;
    this.price = price;
    this.billing_cycle = billing_cycle;
    this.bid_credits = bid_credits || 0;
    this.used_bid_credits = used_bid_credits || 0;
    this.features = features;
    this.start_date = start_date;
    this.end_date = end_date;
    this.auto_renew = auto_renew !== false;
    this.status = status || 'active';
    this.payment_method = payment_method;
    this.last_payment_date = last_payment_date;
    this.next_billing_date = next_billing_date;
    this.created_at = created_at;
    this.updated_at = updated_at;
  }

  toDTO() {
    return {
      subscription_id: this.subscription_id,
      freelancer_id: this.freelancer_id,
      plan_name: this.plan_name,
      plan_type: this.plan_type,
      price: parseFloat(this.price),
      billing_cycle: this.billing_cycle,
      bid_credits: this.bid_credits,
      used_bid_credits: this.used_bid_credits,
      features: this.features,
      start_date: this.start_date,
      end_date: this.end_date,
      auto_renew: this.auto_renew,
      status: this.status,
      payment_method: this.payment_method,
      last_payment_date: this.last_payment_date,
      next_billing_date: this.next_billing_date,
      created_at: this.created_at,
      updated_at: this.updated_at
    };
  }
}
