import { sendEmail, emailTemplates } from '../config/email.config.js';

/**
 * Centralized Email Service
 * Use this service to send emails throughout the application
 */
export class EmailService {
  
  // ==================== AUTHENTICATION EMAILS ====================
  
  static async sendVerificationCode(email, code, userName) {
    const template = emailTemplates.verificationCode(code, userName);
    return await sendEmail(email, template);
  }

  static async sendPasswordResetOTP(email, code, userName) {
    const template = emailTemplates.passwordResetOTP(code, userName);
    return await sendEmail(email, template);
  }

  static async sendPasswordResetSuccess(email, userName) {
    const template = emailTemplates.passwordResetSuccess(userName);
    return await sendEmail(email, template);
  }

  // ==================== WELCOME EMAILS ====================
  
  static async sendWelcomeFreelancer(email, userName, firstName) {
    const template = emailTemplates.welcomeFreelancer(userName, firstName);
    return await sendEmail(email, template);
  }

  static async sendWelcomeClient(email, userName, firstName) {
    const template = emailTemplates.welcomeClient(userName, firstName);
    return await sendEmail(email, template);
  }

  // ==================== PROJECT EMAILS ====================
  
  static async sendProjectPosted(clientEmail, clientName, projectTitle, projectId) {
    const template = emailTemplates.projectPosted(clientName, projectTitle, projectId);
    return await sendEmail(clientEmail, template);
  }

  static async sendNewProjectAlert(freelancerEmail, freelancerName, projectTitle, clientName, budget, projectId) {
    const template = emailTemplates.newProjectAlert(freelancerName, projectTitle, clientName, budget, projectId);
    return await sendEmail(freelancerEmail, template);
  }

  // ==================== PROPOSAL/BID EMAILS ====================
  
  static async sendProposalReceived(clientEmail, clientName, freelancerName, projectTitle, proposalAmount, proposalId) {
    const template = emailTemplates.proposalReceived(clientName, freelancerName, projectTitle, proposalAmount, proposalId);
    return await sendEmail(clientEmail, template);
  }

  static async sendProposalAccepted(freelancerEmail, freelancerName, clientName, projectTitle, amount, projectId) {
    const template = emailTemplates.proposalAccepted(freelancerName, clientName, projectTitle, amount, projectId);
    return await sendEmail(freelancerEmail, template);
  }

  static async sendProposalRejected(freelancerEmail, freelancerName, projectTitle) {
    const template = emailTemplates.proposalRejected(freelancerName, projectTitle);
    return await sendEmail(freelancerEmail, template);
  }

  // ==================== MILESTONE EMAILS ====================
  
  static async sendMilestoneCreated(freelancerEmail, freelancerName, clientName, milestoneTitle, amount, projectTitle) {
    const template = emailTemplates.milestoneCreated(freelancerName, clientName, milestoneTitle, amount, projectTitle);
    return await sendEmail(freelancerEmail, template);
  }

  static async sendMilestoneCompleted(clientEmail, clientName, freelancerName, milestoneTitle, amount) {
    const template = emailTemplates.milestoneCompleted(clientName, freelancerName, milestoneTitle, amount);
    return await sendEmail(clientEmail, template);
  }

  static async sendMilestoneApproved(freelancerEmail, freelancerName, milestoneTitle, amount) {
    const template = emailTemplates.milestoneApproved(freelancerName, milestoneTitle, amount);
    return await sendEmail(freelancerEmail, template);
  }

  // ==================== PAYMENT EMAILS ====================
  
  static async sendPaymentReceived(email, userName, amount, projectTitle, transactionId) {
    const template = emailTemplates.paymentReceived(userName, amount, projectTitle, transactionId);
    return await sendEmail(email, template);
  }

  static async sendWithdrawalRequest(email, userName, amount, method, requestId) {
    const template = emailTemplates.withdrawalRequest(userName, amount, method, requestId);
    return await sendEmail(email, template);
  }

  static async sendWithdrawalCompleted(email, userName, amount, method) {
    const template = emailTemplates.withdrawalCompleted(userName, amount, method);
    return await sendEmail(email, template);
  }

  // ==================== MESSAGE EMAILS ====================
  
  static async sendNewMessage(recipientEmail, recipientName, senderName, messagePreview) {
    const template = emailTemplates.newMessage(recipientName, senderName, messagePreview);
    return await sendEmail(recipientEmail, template);
  }

  // ==================== REVIEW EMAILS ====================
  
  static async sendNewReview(email, userName, reviewerName, rating, projectTitle) {
    const template = emailTemplates.newReview(userName, reviewerName, rating, projectTitle);
    return await sendEmail(email, template);
  }

  // ==================== ADMIN EMAILS ====================
  
  static async sendAccountVerified(email, userName) {
    const template = emailTemplates.accountVerified(userName);
    return await sendEmail(email, template);
  }

  static async sendAccountSuspended(email, userName, reason) {
    const template = emailTemplates.accountSuspended(userName, reason);
    return await sendEmail(email, template);
  }

  // ==================== HELPER METHODS ====================
  
  /**
   * Send custom email with custom template
   * @param {string} to - Recipient email
   * @param {object} template - Template object with subject, html, and text
   */
  static async sendCustomEmail(to, template) {
    return await sendEmail(to, template);
  }

  /**
   * Send bulk emails (for notifications, newsletters, etc.)
   * @param {Array} recipients - Array of email addresses
   * @param {object} template - Template object
   */
  static async sendBulkEmail(recipients, template) {
    const results = [];
    
    for (const email of recipients) {
      try {
        const result = await sendEmail(email, template);
        results.push({ email, success: true, result });
      } catch (error) {
        results.push({ email, success: false, error: error.message });
      }
    }
    
    return results;
  }

  static buildMarketingTemplate({
    subject,
    title,
    body,
    previewText,
    couponCode,
    couponDescription,
    couponDiscountType,
    couponDiscountValue,
    ctaText,
    ctaUrl,
    recipientName,
  }) {
    const hasCoupon = Boolean(couponCode);
    const couponValue = couponDiscountValue
      ? `${couponDiscountValue}${couponDiscountType === 'percent' ? '%' : ' USD'}`
      : null;

    return {
      subject: subject || 'Freeio Promotion',
      html: `
        <!DOCTYPE html>
        <html>
        <head><style>${emailStyles}</style></head>
        <body>
          <div class="container">
            <div class="header">
              <h1>${title || 'Latest Offer from Freeio'}</h1>
            </div>
            <div class="content">
              <p>Hello <strong>${recipientName || 'there'}</strong>,</p>
              ${previewText ? `<p class="highlight">${previewText}</p>` : ''}
              <div>${body || "We've got something exciting for you."}</div>
              ${hasCoupon ? `
                <div class="info-box">
                  <p><strong>Coupon Code:</strong> <span class="highlight">${couponCode}</span></p>
                  ${couponValue ? `<p><strong>Discount:</strong> ${couponValue}</p>` : ''}
                  ${couponDescription ? `<p>${couponDescription}</p>` : ''}
                </div>
              ` : ''}
              ${ctaText && ctaUrl ? `<a href="${ctaUrl}" class="button">${ctaText}</a>` : ''}
            </div>
            <div class="footer">
              <p>&copy; ${new Date().getFullYear()} Freeio Platform. All rights reserved.</p>
            </div>
          </div>
        </body>
        </html>
      `,
      text: [previewText, body, hasCoupon ? `Coupon: ${couponCode}` : null, ctaText && ctaUrl ? `${ctaText}: ${ctaUrl}` : null]
        .filter(Boolean)
        .join('\n\n')
    };
  }

  static async sendMarketingBroadcast(recipients, payload) {
    const results = [];

    for (const recipient of recipients) {
      const template = this.buildMarketingTemplate({
        ...payload,
        recipientName: recipient.first_name || recipient.user_name,
      });

      try {
        const result = await sendEmail(recipient.user_email, template);
        results.push({ email: recipient.user_email, success: true, result });
      } catch (error) {
        results.push({ email: recipient.user_email, success: false, error: error.message });
      }
    }

    return results;
  }
}
