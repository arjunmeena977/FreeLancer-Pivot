import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

// Create reusable transporter
const createTransporter = () => {
  // For development/testing, use Ethereal (fake SMTP service)
  // For production, use real email service (Gmail, SendGrid, etc.)
  
  if (process.env.EMAIL_SERVICE === 'gmail') {
    return nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD // Use app-specific password for Gmail
      }
    });
  }
  
  if (process.env.EMAIL_SERVICE === 'smtp') {
    return nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT,
      secure: process.env.SMTP_SECURE === 'true', // true for 465, false for other ports
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASSWORD
      }
    });
  }
  
  // Default: Console logging for development (no actual emails sent)
  console.log('⚠️  Email service not configured. Emails will be logged to console only.');
  console.log('To send real emails, configure EMAIL_SERVICE in .env file');
  
  return null;
};

export const transporter = createTransporter();

// Common email styles
const emailStyles = `
  body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; }
  .container { max-width: 600px; margin: 0 auto; padding: 20px; background: #ffffff; }
  .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px 20px; text-align: center; }
  .header h1 { margin: 0; font-size: 28px; }
  .content { background: #f9f9f9; padding: 30px; border-left: 4px solid #667eea; }
  .button { 
    display: inline-block; 
    padding: 12px 30px; 
    background: #667eea; 
    color: white !important; 
    text-decoration: none; 
    border-radius: 5px; 
    margin: 20px 0;
    font-weight: bold;
  }
  .code { 
    font-size: 32px; 
    font-weight: bold; 
    color: #667eea; 
    letter-spacing: 5px;
    text-align: center;
    padding: 20px;
    background: white;
    border: 2px dashed #667eea;
    margin: 20px 0;
  }
  .info-box { background: #e8eaf6; padding: 15px; border-radius: 5px; margin: 15px 0; }
  .highlight { color: #667eea; font-weight: bold; }
  .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; border-top: 1px solid #e0e0e0; margin-top: 20px; }
  .footer a { color: #667eea; text-decoration: none; }
`;

// Email templates
export const emailTemplates = {
  // ==================== AUTHENTICATION ====================
  
  verificationCode: (code, userName) => ({
    subject: '🔐 Verify Your Email - Freeio Platform',
    html: `
      <!DOCTYPE html>
      <html>
      <head><style>${emailStyles}</style></head>
      <body>
        <div class="container">
          <div class="header">
            <h1>✉️ Email Verification</h1>
          </div>
          <div class="content">
            <p>Hello <strong>${userName || 'there'}</strong>,</p>
            <p>Thank you for signing up on Freeio! Please use the verification code below to complete your registration:</p>
            <div class="code">${code}</div>
            <p><strong>⏰ This code will expire in 30 minutes.</strong></p>
            <p>If you didn't request this code, please ignore this email.</p>
          </div>
          <div class="footer">
            <p>&copy; ${new Date().getFullYear()} Freeio Platform. All rights reserved.</p>
            <p><a href="#">Terms</a> | <a href="#">Privacy</a> | <a href="#">Support</a></p>
          </div>
        </div>
      </body>
      </html>
    `,
    text: `Your verification code is: ${code}. This code will expire in 30 minutes.`
  }),

  passwordResetOTP: (code, userName) => ({
    subject: '🔑 Password Reset Request - Freeio',
    html: `
      <!DOCTYPE html>
      <html>
      <head><style>${emailStyles}</style></head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🔑 Password Reset</h1>
          </div>
          <div class="content">
            <p>Hello <strong>${userName || 'there'}</strong>,</p>
            <p>We received a request to reset your password. Use the OTP code below:</p>
            <div class="code">${code}</div>
            <p><strong>⏰ This code will expire in 10 minutes.</strong></p>
            <div class="info-box">
              <p><strong>⚠️ Security Notice:</strong></p>
              <p>If you didn't request this password reset, please ignore this email and ensure your account is secure.</p>
            </div>
          </div>
          <div class="footer">
            <p>&copy; ${new Date().getFullYear()} Freeio Platform. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `,
    text: `Your password reset OTP is: ${code}. This code will expire in 10 minutes.`
  }),

  passwordResetSuccess: (userName) => ({
    subject: '✅ Password Changed Successfully - Freeio',
    html: `
      <!DOCTYPE html>
      <html>
      <head><style>${emailStyles}</style></head>
      <body>
        <div class="container">
          <div class="header">
            <h1>✅ Password Changed</h1>
          </div>
          <div class="content">
            <p>Hello <strong>${userName}</strong>,</p>
            <p>Your password has been successfully changed.</p>
            <p>If you didn't make this change, please contact our support team immediately.</p>
            <a href="#" class="button">Contact Support</a>
          </div>
          <div class="footer">
            <p>&copy; ${new Date().getFullYear()} Freeio Platform. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `,
    text: `Your password has been successfully changed. If you didn't make this change, contact support immediately.`
  }),

  // ==================== WELCOME EMAILS ====================
  
  welcomeFreelancer: (userName, firstName) => ({
    subject: '🎉 Welcome to Freeio - Start Your Freelancing Journey!',
    html: `
      <!DOCTYPE html>
      <html>
      <head><style>${emailStyles}</style></head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🎉 Welcome to Freeio!</h1>
          </div>
          <div class="content">
            <p>Hello <strong>${firstName || userName}</strong>,</p>
            <p>Welcome to Freeio! We're excited to have you join our community of talented freelancers. 🚀</p>
            
            <h3>✨ Get Started:</h3>
            <div class="info-box">
              <p>✅ <strong>Complete Your Profile</strong> - Add your skills, portfolio, and experience</p>
              <p>✅ <strong>Browse Projects</strong> - Find projects that match your expertise</p>
              <p>✅ <strong>Submit Proposals</strong> - Bid on projects and showcase your talent</p>
              <p>✅ <strong>Build Your Reputation</strong> - Deliver quality work and earn reviews</p>
            </div>
            
            <p>Ready to start? Complete your profile now to get noticed by clients!</p>
            <a href="${process.env.FRONTEND_URL}/freelancer/dashboard" class="button">Go to Dashboard</a>
            
            <p>Need help? Our support team is here for you 24/7.</p>
          </div>
          <div class="footer">
            <p>&copy; ${new Date().getFullYear()} Freeio Platform. All rights reserved.</p>
            <p><a href="#">Help Center</a> | <a href="#">Community</a> | <a href="#">Support</a></p>
          </div>
        </div>
      </body>
      </html>
    `,
    text: `Welcome to Freeio! Complete your profile and start browsing projects to begin your freelancing journey.`
  }),

  welcomeClient: (userName, firstName) => ({
    subject: '🎉 Welcome to Freeio - Find Top Talent Today!',
    html: `
      <!DOCTYPE html>
      <html>
      <head><style>${emailStyles}</style></head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🎉 Welcome to Freeio!</h1>
          </div>
          <div class="content">
            <p>Hello <strong>${firstName || userName}</strong>,</p>
            <p>Welcome to Freeio! We're thrilled to help you connect with talented freelancers for your projects. 💼</p>
            
            <h3>🚀 Get Started:</h3>
            <div class="info-box">
              <p>✅ <strong>Post Your Project</strong> - Describe what you need done</p>
              <p>✅ <strong>Receive Proposals</strong> - Get bids from qualified freelancers</p>
              <p>✅ <strong>Review Profiles</strong> - Check portfolios, ratings, and reviews</p>
              <p>✅ <strong>Hire with Confidence</strong> - Award projects to the best talent</p>
            </div>
            
            <p>Ready to post your first project?</p>
            <a href="${process.env.FRONTEND_URL}/client/post-project" class="button">Post a Project</a>
            
            <p>Questions? Our team is here to help you succeed!</p>
          </div>
          <div class="footer">
            <p>&copy; ${new Date().getFullYear()} Freeio Platform. All rights reserved.</p>
            <p><a href="#">Help Center</a> | <a href="#">How It Works</a> | <a href="#">Support</a></p>
          </div>
        </div>
      </body>
      </html>
    `,
    text: `Welcome to Freeio! Post your first project and connect with talented freelancers today.`
  }),

  // ==================== PROJECT NOTIFICATIONS ====================
  
  projectPosted: (clientName, projectTitle, projectId) => ({
    subject: '✅ Your Project Has Been Posted - Freeio',
    html: `
      <!DOCTYPE html>
      <html>
      <head><style>${emailStyles}</style></head>
      <body>
        <div class="container">
          <div class="header">
            <h1>✅ Project Posted Successfully!</h1>
          </div>
          <div class="content">
            <p>Hello <strong>${clientName}</strong>,</p>
            <p>Great news! Your project <strong class="highlight">"${projectTitle}"</strong> has been posted successfully. 🎯</p>
            
            <div class="info-box">
              <p><strong>What happens next?</strong></p>
              <p>📬 Freelancers will start submitting proposals</p>
              <p>📊 You'll receive notifications for each new proposal</p>
              <p>👥 Review freelancer profiles and their proposals</p>
              <p>✅ Award the project to your chosen freelancer</p>
            </div>
            
            <a href="${process.env.FRONTEND_URL}/client/projects/${projectId}" class="button">View Project</a>
            
            <p>Tip: Respond quickly to proposals to secure the best talent!</p>
          </div>
          <div class="footer">
            <p>&copy; ${new Date().getFullYear()} Freeio Platform. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `,
    text: `Your project "${projectTitle}" has been posted successfully. Freelancers can now submit proposals.`
  }),

  newProjectAlert: (freelancerName, projectTitle, clientName, budget, projectId) => ({
    subject: '🔔 New Project Alert - Perfect Match for Your Skills!',
    html: `
      <!DOCTYPE html>
      <html>
      <head><style>${emailStyles}</style></head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🔔 New Project Alert!</h1>
          </div>
          <div class="content">
            <p>Hello <strong>${freelancerName}</strong>,</p>
            <p>A new project matching your skills has been posted! 🎯</p>
            
            <div class="info-box">
              <h3 style="margin-top: 0;">${projectTitle}</h3>
              <p><strong>Posted by:</strong> ${clientName}</p>
              <p><strong>Budget:</strong> <span class="highlight">$${budget}</span></p>
            </div>
            
            <p>Don't miss this opportunity! Submit your proposal before other freelancers do.</p>
            <a href="${process.env.FRONTEND_URL}/freelancer/projects/${projectId}" class="button">View Project & Submit Proposal</a>
          </div>
          <div class="footer">
            <p>&copy; ${new Date().getFullYear()} Freeio Platform. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `,
    text: `New project alert: "${projectTitle}" - Budget: $${budget}. View and submit your proposal now!`
  }),

  // ==================== BID/PROPOSAL NOTIFICATIONS ====================
  
  proposalReceived: (clientName, freelancerName, projectTitle, proposalAmount, proposalId) => ({
    subject: '📬 New Proposal Received - Freeio',
    html: `
      <!DOCTYPE html>
      <html>
      <head><style>${emailStyles}</style></head>
      <body>
        <div class="container">
          <div class="header">
            <h1>📬 New Proposal Received!</h1>
          </div>
          <div class="content">
            <p>Hello <strong>${clientName}</strong>,</p>
            <p>Great news! <strong class="highlight">${freelancerName}</strong> has submitted a proposal for your project. 🎉</p>
            
            <div class="info-box">
              <p><strong>Project:</strong> ${projectTitle}</p>
              <p><strong>Proposed Amount:</strong> <span class="highlight">$${proposalAmount}</span></p>
              <p><strong>Freelancer:</strong> ${freelancerName}</p>
            </div>
            
            <p>Review the proposal, check the freelancer's profile, and make your decision!</p>
            <a href="${process.env.FRONTEND_URL}/client/proposals/${proposalId}" class="button">Review Proposal</a>
          </div>
          <div class="footer">
            <p>&copy; ${new Date().getFullYear()} Freeio Platform. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `,
    text: `New proposal from ${freelancerName} for "${projectTitle}" - Amount: $${proposalAmount}`
  }),

  proposalAccepted: (freelancerName, clientName, projectTitle, amount, projectId) => ({
    subject: '🎉 Congratulations! Your Proposal Was Accepted - Freeio',
    html: `
      <!DOCTYPE html>
      <html>
      <head><style>${emailStyles}</style></head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🎉 Proposal Accepted!</h1>
          </div>
          <div class="content">
            <p>Hello <strong>${freelancerName}</strong>,</p>
            <p>Congratulations! 🎊 Your proposal has been accepted by <strong class="highlight">${clientName}</strong>!</p>
            
            <div class="info-box">
              <h3 style="margin-top: 0;">${projectTitle}</h3>
              <p><strong>Project Value:</strong> <span class="highlight">$${amount}</span></p>
              <p><strong>Client:</strong> ${clientName}</p>
            </div>
            
            <p><strong>Next Steps:</strong></p>
            <p>✅ Review project requirements carefully</p>
            <p>✅ Communicate with the client</p>
            <p>✅ Start working and deliver quality results</p>
            
            <a href="${process.env.FRONTEND_URL}/freelancer/projects/${projectId}" class="button">Start Working</a>
          </div>
          <div class="footer">
            <p>&copy; ${new Date().getFullYear()} Freeio Platform. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `,
    text: `Congratulations! Your proposal for "${projectTitle}" has been accepted. Project value: $${amount}`
  }),

  proposalRejected: (freelancerName, projectTitle) => ({
    subject: 'Update on Your Proposal - Freeio',
    html: `
      <!DOCTYPE html>
      <html>
      <head><style>${emailStyles}</style></head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Proposal Update</h1>
          </div>
          <div class="content">
            <p>Hello <strong>${freelancerName}</strong>,</p>
            <p>Thank you for your proposal on <strong>"${projectTitle}"</strong>.</p>
            <p>Unfortunately, the client has decided to move forward with another freelancer this time.</p>
            
            <div class="info-box">
              <p><strong>💡 Keep Going!</strong></p>
              <p>Don't be discouraged! There are plenty of opportunities on Freeio.</p>
              <p>✨ Browse new projects that match your skills</p>
              <p>✨ Update your profile to stand out</p>
              <p>✨ Submit compelling proposals</p>
            </div>
            
            <a href="${process.env.FRONTEND_URL}/freelancer/projects" class="button">Browse New Projects</a>
          </div>
          <div class="footer">
            <p>&copy; ${new Date().getFullYear()} Freeio Platform. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `,
    text: `Your proposal for "${projectTitle}" was not selected. Keep browsing for new opportunities!`
  }),

  // ==================== MILESTONE NOTIFICATIONS ====================
  
  milestoneCreated: (freelancerName, clientName, milestoneTitle, amount, projectTitle) => ({
    subject: '📋 New Milestone Created - Freeio',
    html: `
      <!DOCTYPE html>
      <html>
      <head><style>${emailStyles}</style></head>
      <body>
        <div class="container">
          <div class="header">
            <h1>📋 New Milestone Created</h1>
          </div>
          <div class="content">
            <p>Hello <strong>${freelancerName}</strong>,</p>
            <p><strong>${clientName}</strong> has created a new milestone for your project.</p>
            
            <div class="info-box">
              <p><strong>Project:</strong> ${projectTitle}</p>
              <p><strong>Milestone:</strong> ${milestoneTitle}</p>
              <p><strong>Amount:</strong> <span class="highlight">$${amount}</span></p>
            </div>
            
            <p>Review the milestone details and start working to complete it!</p>
            <a href="${process.env.FRONTEND_URL}/freelancer/milestones" class="button">View Milestone</a>
          </div>
          <div class="footer">
            <p>&copy; ${new Date().getFullYear()} Freeio Platform. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `,
    text: `New milestone "${milestoneTitle}" created for ${projectTitle}. Amount: $${amount}`
  }),

  milestoneCompleted: (clientName, freelancerName, milestoneTitle, amount) => ({
    subject: '✅ Milestone Completed - Review Required - Freeio',
    html: `
      <!DOCTYPE html>
      <html>
      <head><style>${emailStyles}</style></head>
      <body>
        <div class="container">
          <div class="header">
            <h1>✅ Milestone Completed</h1>
          </div>
          <div class="content">
            <p>Hello <strong>${clientName}</strong>,</p>
            <p><strong>${freelancerName}</strong> has marked the milestone <strong>"${milestoneTitle}"</strong> as completed. 🎯</p>
            
            <div class="info-box">
              <p><strong>Milestone:</strong> ${milestoneTitle}</p>
              <p><strong>Amount:</strong> <span class="highlight">$${amount}</span></p>
            </div>
            
            <p>Please review the work and approve the milestone to release payment.</p>
            <a href="${process.env.FRONTEND_URL}/client/milestones" class="button">Review & Approve</a>
          </div>
          <div class="footer">
            <p>&copy; ${new Date().getFullYear()} Freeio Platform. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `,
    text: `Milestone "${milestoneTitle}" completed by ${freelancerName}. Please review and approve.`
  }),

  milestoneApproved: (freelancerName, milestoneTitle, amount) => ({
    subject: '🎉 Milestone Approved - Payment Released - Freeio',
    html: `
      <!DOCTYPE html>
      <html>
      <head><style>${emailStyles}</style></head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🎉 Milestone Approved!</h1>
          </div>
          <div class="content">
            <p>Hello <strong>${freelancerName}</strong>,</p>
            <p>Great news! Your milestone <strong>"${milestoneTitle}"</strong> has been approved! 🎊</p>
            
            <div class="info-box">
              <p><strong>Milestone:</strong> ${milestoneTitle}</p>
              <p><strong>Payment Released:</strong> <span class="highlight">$${amount}</span></p>
            </div>
            
            <p>The payment has been released to your account. Keep up the excellent work!</p>
            <a href="${process.env.FRONTEND_URL}/freelancer/wallet" class="button">View Wallet</a>
          </div>
          <div class="footer">
            <p>&copy; ${new Date().getFullYear()} Freeio Platform. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `,
    text: `Milestone "${milestoneTitle}" approved! Payment of $${amount} released to your wallet.`
  }),

  // ==================== PAYMENT NOTIFICATIONS ====================
  
  paymentReceived: (userName, amount, projectTitle, transactionId) => ({
    subject: '💰 Payment Received - Freeio',
    html: `
      <!DOCTYPE html>
      <html>
      <head><style>${emailStyles}</style></head>
      <body>
        <div class="container">
          <div class="header">
            <h1>💰 Payment Received!</h1>
          </div>
          <div class="content">
            <p>Hello <strong>${userName}</strong>,</p>
            <p>You've received a payment! 💵</p>
            
            <div class="info-box">
              <p><strong>Amount:</strong> <span class="highlight">$${amount}</span></p>
              <p><strong>Project:</strong> ${projectTitle}</p>
              <p><strong>Transaction ID:</strong> ${transactionId}</p>
            </div>
            
            <p>The funds have been added to your wallet.</p>
            <a href="${process.env.FRONTEND_URL}/freelancer/wallet" class="button">View Wallet</a>
          </div>
          <div class="footer">
            <p>&copy; ${new Date().getFullYear()} Freeio Platform. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `,
    text: `Payment received: $${amount} for "${projectTitle}". Transaction ID: ${transactionId}`
  }),

  withdrawalRequest: (userName, amount, method, requestId) => ({
    subject: '🏦 Withdrawal Request Submitted - Freeio',
    html: `
      <!DOCTYPE html>
      <html>
      <head><style>${emailStyles}</style></head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🏦 Withdrawal Request</h1>
          </div>
          <div class="content">
            <p>Hello <strong>${userName}</strong>,</p>
            <p>Your withdrawal request has been submitted successfully.</p>
            
            <div class="info-box">
              <p><strong>Amount:</strong> <span class="highlight">$${amount}</span></p>
              <p><strong>Method:</strong> ${method}</p>
              <p><strong>Request ID:</strong> ${requestId}</p>
              <p><strong>Status:</strong> Processing</p>
            </div>
            
            <p>We'll process your request within 2-5 business days. You'll receive a confirmation email once completed.</p>
          </div>
          <div class="footer">
            <p>&copy; ${new Date().getFullYear()} Freeio Platform. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `,
    text: `Withdrawal request submitted: $${amount} via ${method}. Request ID: ${requestId}`
  }),

  withdrawalCompleted: (userName, amount, method) => ({
    subject: '✅ Withdrawal Completed - Freeio',
    html: `
      <!DOCTYPE html>
      <html>
      <head><style>${emailStyles}</style></head>
      <body>
        <div class="container">
          <div class="header">
            <h1>✅ Withdrawal Completed!</h1>
          </div>
          <div class="content">
            <p>Hello <strong>${userName}</strong>,</p>
            <p>Your withdrawal has been processed successfully! 🎉</p>
            
            <div class="info-box">
              <p><strong>Amount:</strong> <span class="highlight">$${amount}</span></p>
              <p><strong>Method:</strong> ${method}</p>
              <p><strong>Status:</strong> ✅ Completed</p>
            </div>
            
            <p>The funds should appear in your account within 1-3 business days.</p>
            <a href="${process.env.FRONTEND_URL}/freelancer/wallet" class="button">View Transaction History</a>
          </div>
          <div class="footer">
            <p>&copy; ${new Date().getFullYear()} Freeio Platform. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `,
    text: `Withdrawal completed: $${amount} via ${method}. Funds will arrive in 1-3 business days.`
  }),

  // ==================== MESSAGE NOTIFICATIONS ====================
  
  newMessage: (recipientName, senderName, messagePreview) => ({
    subject: '💬 New Message from ' + senderName + ' - Freeio',
    html: `
      <!DOCTYPE html>
      <html>
      <head><style>${emailStyles}</style></head>
      <body>
        <div class="container">
          <div class="header">
            <h1>💬 New Message</h1>
          </div>
          <div class="content">
            <p>Hello <strong>${recipientName}</strong>,</p>
            <p>You have a new message from <strong class="highlight">${senderName}</strong>.</p>
            
            <div class="info-box">
              <p><em>"${messagePreview.substring(0, 150)}${messagePreview.length > 150 ? '...' : ''}"</em></p>
            </div>
            
            <p>Reply quickly to keep the conversation going!</p>
            <a href="${process.env.FRONTEND_URL}/messages" class="button">View Message</a>
          </div>
          <div class="footer">
            <p>&copy; ${new Date().getFullYear()} Freeio Platform. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `,
    text: `New message from ${senderName}: "${messagePreview.substring(0, 100)}..."`
  }),

  // ==================== REVIEW NOTIFICATIONS ====================
  
  newReview: (userName, reviewerName, rating, projectTitle) => ({
    subject: '⭐ New Review Received - Freeio',
    html: `
      <!DOCTYPE html>
      <html>
      <head><style>${emailStyles}</style></head>
      <body>
        <div class="container">
          <div class="header">
            <h1>⭐ New Review!</h1>
          </div>
          <div class="content">
            <p>Hello <strong>${userName}</strong>,</p>
            <p><strong>${reviewerName}</strong> has left a review for your work on <strong>"${projectTitle}"</strong>!</p>
            
            <div class="info-box">
              <p><strong>Rating:</strong> ${'⭐'.repeat(rating)} (${rating}/5)</p>
              <p><strong>Project:</strong> ${projectTitle}</p>
            </div>
            
            <p>Great reviews help you get more clients. Keep up the excellent work!</p>
            <a href="${process.env.FRONTEND_URL}/freelancer/reviews" class="button">View Review</a>
          </div>
          <div class="footer">
            <p>&copy; ${new Date().getFullYear()} Freeio Platform. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `,
    text: `New review from ${reviewerName} for "${projectTitle}". Rating: ${rating}/5 stars.`
  }),

  // ==================== ADMIN NOTIFICATIONS ====================
  
  accountVerified: (userName) => ({
    subject: '✅ Account Verified - Freeio',
    html: `
      <!DOCTYPE html>
      <html>
      <head><style>${emailStyles}</style></head>
      <body>
        <div class="container">
          <div class="header">
            <h1>✅ Account Verified!</h1>
          </div>
          <div class="content">
            <p>Hello <strong>${userName}</strong>,</p>
            <p>Congratulations! Your account has been verified. 🎉</p>
            <p>You now have full access to all platform features.</p>
            <a href="${process.env.FRONTEND_URL}/dashboard" class="button">Go to Dashboard</a>
          </div>
          <div class="footer">
            <p>&copy; ${new Date().getFullYear()} Freeio Platform. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `,
    text: `Your account has been verified. You now have full access to all features.`
  }),

  accountSuspended: (userName, reason) => ({
    subject: '⚠️ Account Suspended - Freeio',
    html: `
      <!DOCTYPE html>
      <html>
      <head><style>${emailStyles}</style></head>
      <body>
        <div class="container">
          <div class="header">
            <h1>⚠️ Account Suspended</h1>
          </div>
          <div class="content">
            <p>Hello <strong>${userName}</strong>,</p>
            <p>Your account has been temporarily suspended.</p>
            
            <div class="info-box">
              <p><strong>Reason:</strong> ${reason}</p>
            </div>
            
            <p>If you believe this is a mistake, please contact our support team.</p>
            <a href="${process.env.FRONTEND_URL}/support" class="button">Contact Support</a>
          </div>
          <div class="footer">
            <p>&copy; ${new Date().getFullYear()} Freeio Platform. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `,
    text: `Your account has been suspended. Reason: ${reason}. Contact support for assistance.`
  })
};

export const sendEmail = async (to, template, data) => {
  try {
    if (!transporter) {
      // Log to console in development
      console.log('\n📧 EMAIL (Development Mode - Not Sent):');
      console.log('To:', to);
      console.log('Subject:', template.subject);
      console.log('Content:', template.text);
      console.log('─'.repeat(50) + '\n');
      return { success: true, mode: 'console' };
    }

    const mailOptions = {
      from: process.env.EMAIL_FROM || '"Freelancer Platform" <noreply@freelancer.com>',
      to,
      subject: template.subject,
      html: template.html,
      text: template.text
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Email sent:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ Email sending failed:', error.message);
    // Log to console as fallback
    console.log('\n📧 EMAIL (Fallback - Failed to Send):');
    console.log('To:', to);
    console.log('Subject:', template.subject);
    console.log('Content:', template.text);
    console.log('─'.repeat(50) + '\n');
    return { success: false, error: error.message };
  }
};
