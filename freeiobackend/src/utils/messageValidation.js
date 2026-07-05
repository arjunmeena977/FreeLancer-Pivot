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
    
    // Normalize message to bypass common obfuscation attempts:
    // 1. Remove spaces, dashes, dots between digits (e.g., "9 8 7 6 5 - 4 3 2 1" -> "987654321")
    const normalizedDigits = message.replace(/(?<=\d)[\s.-]+(?=\d)/g, '');
    
    // 2. Convert standard "at" / "dot" bypass patterns to standard email format (e.g. "test at gmail dot com" -> "test@gmail.com")
    const normalizedEmail = message
      .replace(/\s+at\s+/gi, '@')
      .replace(/\s+dot\s+/gi, '.')
      .replace(/\s*@\s*/g, '@')
      .replace(/\s*\.\s*/g, '.');

    const messageLower = message.toLowerCase();
    const normalizedDigitsLower = normalizedDigits.toLowerCase();
    const normalizedEmailLower = normalizedEmail.toLowerCase();

    // Check for sensitive keywords in original and normalized texts
    for (const keyword of this.sensitiveKeywords) {
      const kw = keyword.toLowerCase();
      if (messageLower.includes(kw) || 
          normalizedDigitsLower.includes(kw) || 
          normalizedEmailLower.includes(kw)) {
        violations.push(`Contains prohibited keyword: "${keyword}"`);
      }
    }

    // Check for patterns on appropriate normalized texts
    const patternChecks = [
      { name: 'phone number', pattern: this.patterns.phoneNumber, text: normalizedDigits },
      { name: 'email address', pattern: this.patterns.email, text: normalizedEmail },
      { name: 'bank account number', pattern: this.patterns.bankAccount, text: normalizedDigits },
      { name: 'card number', pattern: this.patterns.cardNumber, text: normalizedDigits },
      { name: 'IBAN', pattern: this.patterns.iban, text: message },
      { name: 'SWIFT code', pattern: this.patterns.swift, text: message },
      { name: 'SSN', pattern: this.patterns.ssn, text: normalizedDigits },
      { name: 'national ID', pattern: this.patterns.nationalId, text: message },
      { name: 'passport number', pattern: this.patterns.passport, text: message },
      { name: 'suspicious URL', pattern: this.patterns.suspiciousUrl, text: message }
    ];

    for (const check of patternChecks) {
      const matches = check.text.match(check.pattern);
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

    return `Warning: Sharing contact details (email, phone number) or payment info is prohibited due to privacy policy.`;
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
