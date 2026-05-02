export class NotificationSettings {
  constructor({
    setting_id,
    freelancer_id,
    email_notifications,
    sms_notifications,
    push_notifications,
    bid_updates,
    message_alerts,
    project_updates,
    payment_notifications,
    marketing_emails,
    weekly_summary,
    created_at,
    updated_at
  }) {
    this.setting_id = setting_id || null;
    this.freelancer_id = freelancer_id;
    this.email_notifications = email_notifications !== false;
    this.sms_notifications = sms_notifications || false;
    this.push_notifications = push_notifications !== false;
    this.bid_updates = bid_updates !== false;
    this.message_alerts = message_alerts !== false;
    this.project_updates = project_updates !== false;
    this.payment_notifications = payment_notifications !== false;
    this.marketing_emails = marketing_emails || false;
    this.weekly_summary = weekly_summary !== false;
    this.created_at = created_at;
    this.updated_at = updated_at;
  }

  toDTO() {
    return {
      setting_id: this.setting_id,
      freelancer_id: this.freelancer_id,
      email_notifications: this.email_notifications,
      sms_notifications: this.sms_notifications,
      push_notifications: this.push_notifications,
      bid_updates: this.bid_updates,
      message_alerts: this.message_alerts,
      project_updates: this.project_updates,
      payment_notifications: this.payment_notifications,
      marketing_emails: this.marketing_emails,
      weekly_summary: this.weekly_summary,
      created_at: this.created_at,
      updated_at: this.updated_at
    };
  }
}
