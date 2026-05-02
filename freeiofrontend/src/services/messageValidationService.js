/**
 * Message Validation Service
 * Detects personal information in messages to prevent sharing outside platform
 */

// Regex patterns for detecting personal information
const PATTERNS = {
  // Phone numbers (various formats)
  phone: /(\+?1[-.\s]?)?\(?([0-9]{3})\)?[-.\s]?([0-9]{3})[-.\s]?([0-9]{4})|(\+\d{1,3}[-.\s]?\d{1,14})/g,

  // Email addresses
  email: /([a-zA-Z0-9._%-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/g,

  // WhatsApp/Telegram/Messenger handles
  socialHandles:
    /(whatsapp|telegram|signal|wickr|viber|messenger|wa\.me|t\.me|tg\.me)[:\/\s]*/gi,

  // URLs (except platform URLs)
  urls: /(https?:\/\/(?!Freeio\.com)[^\s]+)/g,

  // Payment info patterns
  payment: /(bank account|credit card|debit card|paypal|crypto|bitcoin|wallet|bank details|ifsc|routing number)/gi,

  // Address patterns
  address: /(street|avenue|boulevard|road|drive|suite|apartment|apt|unit|zip|postal|city|state|province|country|address)[\s:]*\d+/gi,

  // Personal identification
  identification: /(passport|ssn|social security|driver['']s license|national id|aadhar|pan|license number)/gi,

  // Video call links (except platform calls)
  videoLinks: /(skype|google meet|zoom|teams|whereby|appear|jitsi)[:\/]*/gi,

  // Suspicious patterns
  suspiciousWords: /(contact me outside|call me|text me|dm me|reach me at|let's talk on|move to|switch to|use this instead)/gi,
};

const VIOLATION_TYPES = {
  PHONE: "phone",
  EMAIL: "email",
  SOCIAL_HANDLES: "social_handles",
  URLS: "urls",
  PAYMENT_INFO: "payment_info",
  ADDRESS: "address",
  IDENTIFICATION: "identification",
  VIDEO_LINKS: "video_links",
  SUSPICIOUS_WORDS: "suspicious_words",
};

/**
 * Validate message for personal information
 * @param {string} message - Message text to validate
 * @returns {object} - Validation result with violations and severity
 */
export const validateMessage = (message) => {
  if (!message || typeof message !== "string") {
    return { isValid: true, violations: [], severity: "none" };
  }

  const violations = [];
  const messageLower = message.toLowerCase();

  // Check each pattern
  if (PATTERNS.phone.test(message)) {
    violations.push({
      type: VIOLATION_TYPES.PHONE,
      message: "Phone numbers cannot be shared in messages",
      severity: "high",
    });
  }

  if (PATTERNS.email.test(message)) {
    violations.push({
      type: VIOLATION_TYPES.EMAIL,
      message: "Email addresses cannot be shared in messages",
      severity: "high",
    });
  }

  if (PATTERNS.socialHandles.test(messageLower)) {
    violations.push({
      type: VIOLATION_TYPES.SOCIAL_HANDLES,
      message: "External social handles cannot be shared (WhatsApp, Telegram, etc.)",
      severity: "high",
    });
  }

  if (PATTERNS.urls.test(message)) {
    violations.push({
      type: VIOLATION_TYPES.URLS,
      message: "External links cannot be shared",
      severity: "high",
    });
  }

  if (PATTERNS.payment.test(messageLower)) {
    violations.push({
      type: VIOLATION_TYPES.PAYMENT_INFO,
      message: "Payment/Banking information cannot be shared",
      severity: "critical",
    });
  }

  if (PATTERNS.address.test(messageLower)) {
    violations.push({
      type: VIOLATION_TYPES.ADDRESS,
      message: "Addresses cannot be shared in messages",
      severity: "high",
    });
  }

  if (PATTERNS.identification.test(messageLower)) {
    violations.push({
      type: VIOLATION_TYPES.IDENTIFICATION,
      message: "Personal identification information cannot be shared",
      severity: "critical",
    });
  }

  if (PATTERNS.videoLinks.test(messageLower)) {
    violations.push({
      type: VIOLATION_TYPES.VIDEO_LINKS,
      message: "Use platform video call feature instead of external services",
      severity: "medium",
    });
  }

  if (PATTERNS.suspiciousWords.test(messageLower)) {
    violations.push({
      type: VIOLATION_TYPES.SUSPICIOUS_WORDS,
      message: "Requests to move communication outside platform are not allowed",
      severity: "high",
    });
  }

  // Determine overall severity
  let maxSeverity = "none";
  if (violations.some((v) => v.severity === "critical")) {
    maxSeverity = "critical";
  } else if (violations.some((v) => v.severity === "high")) {
    maxSeverity = "high";
  } else if (violations.some((v) => v.severity === "medium")) {
    maxSeverity = "medium";
  }

  return {
    isValid: violations.length === 0,
    violations,
    severity: maxSeverity,
  };
};

/**
 * Get warning message based on violations
 * @param {array} violations - Array of violations
 * @returns {string} - Warning message
 */
export const getWarningMessage = (violations) => {
  if (violations.length === 0) return null;

  const criticalViolations = violations.filter((v) => v.severity === "critical");
  const highViolations = violations.filter((v) => v.severity === "high");

  if (criticalViolations.length > 0) {
    return `⚠️ CRITICAL: ${criticalViolations[0].message}. Sharing such information may result in account suspension.`;
  }

  if (highViolations.length > 0) {
    return `⚠️ WARNING: ${highViolations[0].message}. Please keep all communication on the platform.`;
  }

  return `⚠️ ${violations[0].message}`;
};

/**
 * Sanitize message by highlighting violations
 * @param {string} message - Original message
 * @param {array} violations - Array of violations
 * @returns {string} - Message with violations highlighted
 */
export const sanitizeMessage = (message, violations) => {
  if (violations.length === 0) return message;

  let sanitized = message;

  violations.forEach((violation) => {
    switch (violation.type) {
      case VIOLATION_TYPES.PHONE:
        sanitized = sanitized.replace(PATTERNS.phone, "[PHONE_REDACTED]");
        break;
      case VIOLATION_TYPES.EMAIL:
        sanitized = sanitized.replace(PATTERNS.email, "[EMAIL_REDACTED]");
        break;
      case VIOLATION_TYPES.URLS:
        sanitized = sanitized.replace(PATTERNS.urls, "[LINK_REDACTED]");
        break;
      default:
        break;
    }
  });

  return sanitized;
};

/**
 * Log violation for account tracking
 * @param {string} userId - User ID
 * @param {string} message - Message content
 * @param {array} violations - Violations found
 * @param {string} severity - Violation severity
 */
export const logViolation = async (userId, message, violations, severity) => {
  try {
    await fetch("/api/messages/log-violation", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userId,
        message,
        violations,
        severity,
        timestamp: new Date(),
      }),
    });
  } catch (error) {
    console.error("Error logging violation:", error);
  }
};

/**
 * Check if user should be blocked based on violations
 * @param {string} userId - User ID
 * @returns {Promise<boolean>} - Should user be blocked
 */
export const shouldBlockUser = async (userId) => {
  try {
    const response = await fetch(`/api/messages/check-violations/${userId}`);
    const data = await response.json();
    // Block if critical violations > 3 or high violations > 5
    return (
      data.criticalViolations > 3 || data.highViolations > 5
    );
  } catch (error) {
    console.error("Error checking violations:", error);
    return false;
  }
};

/**
 * Block user and notify
 * @param {string} userId - User ID to block
 * @param {string} reason - Reason for blocking
 * @returns {Promise<boolean>} - Success status
 */
export const blockUser = async (userId, reason) => {
  try {
    const response = await fetch("/api/messages/block-user", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userId,
        reason,
        blockedAt: new Date(),
      }),
    });
    return response.ok;
  } catch (error) {
    console.error("Error blocking user:", error);
    return false;
  }
};

/**
 * Get violation statistics for user
 * @param {string} userId - User ID
 * @returns {Promise<object>} - Violation statistics
 */
export const getViolationStats = async (userId) => {
  try {
    const response = await fetch(`/api/messages/violation-stats/${userId}`);
    return await response.json();
  } catch (error) {
    console.error("Error fetching violation stats:", error);
    return { total: 0, critical: 0, high: 0, medium: 0 };
  }
};

export default {
  validateMessage,
  getWarningMessage,
  sanitizeMessage,
  logViolation,
  shouldBlockUser,
  blockUser,
  getViolationStats,
  VIOLATION_TYPES,
};
