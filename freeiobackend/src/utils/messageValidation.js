/**
 * Message Validation Utility
 * Validates messages to prevent sharing of sensitive personal information
 * such as phone numbers, email addresses, bank details, and personal IDs
 */

export class MessageValidator {
  // Patterns to detect sensitive information
  static patterns = {
    // Phone numbers (various international formats)
    phoneNumber: /(\+?\d{1,4}[\s-]?)?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}|\b\d{10,15}\b/g,
    
    // Email addresses
    email: /(([a-zA-Z0-9._-]+@[a-zA-Z0-9._-]+\.[a-zA-Z0-9_-]+))/gi,
    
    // Bank account numbers (8-18 digits)
    bankAccount: /\b\d{8,18}\b/g,
    
    // Credit/Debit card numbers (with or without spaces/dashes)
    cardNumber: /\b(?:\d{4}[\s-]?){3}\d{4}\b/g,
    
    // IBAN (International Bank Account Number)
    iban: /\b[A-Z]{2}\d{2}[A-Z0-9]{4,30}\b/gi,
    
    // SWIFT/BIC codes
    swift: /\b[A-Z]{6}[A-Z0-9]{2}([A-Z0-9]{3})?\b/g,
    
    // Routing numbers (US - 9 digits)
    routingNumber: /\b\d{9}\b/g,
    
    // SSN (Social Security Number - various formats)
    ssn: /\b\d{3}[-\s]?\d{2}[-\s]?\d{4}\b/g,
    
    // National ID patterns (generic)
    nationalId: /\b[A-Z]{1,2}\d{6,10}\b/gi,
    
    // Passport numbers (generic pattern)
    passport: /\b[A-Z]\d{7,9}\b/g,
    
    // URLs that might contain personal info
    suspiciousUrl: /(paypal\.me|venmo\.com|cash\.app|zelle)/gi,
  };

  // Keywords that suggest sharing of sensitive info
  static sensitiveKeywords = [
    'bank account',
    'account number',
    'routing number',
    'swift code',
    'iban',
    'credit card',
    'debit card',
    'card number',
    'cvv',
    'ssn',
    'social security',
    'passport',
    'driver license',
    'drivers license',
    'national id',
    'tax id',
    'paypal',
    'venmo',
    'zelle',
    'cash app',
    'whatsapp',
    'telegram',
    'skype',
    'wechat',
    'my number',
    'call me',
    'text me',
    'my email',
    'contact me at',
    'reach me at'
  ];

  /**
   * Validates a message for sensitive information
   * @param {string} message - The message text to validate
   * @returns {Object} - { isValid: boolean, violations: array, sanitizedMessage: string }
   */
  static validate(message) {
    if (!message || typeof message !== 'string') {
      return { isValid: false, violations: ['Invalid message format'], sanitizedMessage: '' };
    }

    const violations = [];
    const messageLower = message.toLowerCase();

    // Check for sensitive keywords
    for (const keyword of this.sensitiveKeywords) {
      if (messageLower.includes(keyword.toLowerCase())) {
        violations.push(`Contains prohibited keyword: "${keyword}"`);
      }
    }

    // Check for patterns
    const patternChecks = [
      { name: 'phone number', pattern: this.patterns.phoneNumber },
      { name: 'email address', pattern: this.patterns.email },
      { name: 'bank account number', pattern: this.patterns.bankAccount },
      { name: 'card number', pattern: this.patterns.cardNumber },
      { name: 'IBAN', pattern: this.patterns.iban },
      { name: 'SWIFT code', pattern: this.patterns.swift },
      { name: 'SSN', pattern: this.patterns.ssn },
      { name: 'national ID', pattern: this.patterns.nationalId },
      { name: 'passport number', pattern: this.patterns.passport },
      { name: 'suspicious URL', pattern: this.patterns.suspiciousUrl }
    ];

    for (const check of patternChecks) {
      const matches = message.match(check.pattern);
      if (matches && matches.length > 0) {
        // Additional validation to reduce false positives
        if (this.isLikelyViolation(matches[0], check.name)) {
          violations.push(`Contains ${check.name}`);
        }
      }
    }

    return {
      isValid: violations.length === 0,
      violations: violations,
      sanitizedMessage: violations.length === 0 ? message : null
    };
  }

  /**
   * Additional validation to reduce false positives
   * @param {string} match - The matched string
   * @param {string} type - The type of match
   * @returns {boolean} - Whether it's likely a real violation
   */
  static isLikelyViolation(match, type) {
    // For bank account numbers, check if it's not just a regular number in context
    if (type === 'bank account number') {
      // If the number is surrounded by text that suggests it's not a bank account, ignore it
      return true; // For now, flag all matches
    }

    // For phone numbers, check if it's a valid-looking phone number
    if (type === 'phone number') {
      // Remove all non-digit characters
      const digits = match.replace(/\D/g, '');
      // Must have at least 10 digits for a phone number
      return digits.length >= 10 && digits.length <= 15;
    }

    return true;
  }

  /**
   * Get a user-friendly error message
   * @param {Array} violations - Array of violations
   * @returns {string} - User-friendly error message
   */
  static getErrorMessage(violations) {
    if (violations.length === 0) {
      return '';
    }

    return `Your message cannot be sent because it contains sensitive information that violates our privacy and security policy. Please remove any personal details such as phone numbers, email addresses, bank account information, or other identifying information. Use the platform's built-in messaging system for all communications.`;
  }

  /**
   * Validate and sanitize message
   * @param {string} message - The message to validate
   * @returns {Object} - Validation result with error message
   */
  static validateMessage(message) {
    const result = this.validate(message);
    
    if (!result.isValid) {
      return {
        valid: false,
        message: this.getErrorMessage(result.violations),
        violations: result.violations
      };
    }

    return {
      valid: true,
      sanitizedMessage: result.sanitizedMessage
    };
  }
}
