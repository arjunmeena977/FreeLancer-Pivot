import { MessageValidator } from './src/utils/messageValidation.js';

console.log('='.repeat(60));
console.log('MESSAGE VALIDATION TESTS');
console.log('='.repeat(60));

const testCases = [
  {
    name: 'Valid message - general',
    message: 'Hello! I would love to work on your project. I have 5 years of experience in web development.',
    shouldPass: true
  },
  {
    name: 'Valid message - project discussion',
    message: 'The project looks interesting. Can we discuss the requirements in more detail?',
    shouldPass: true
  },
  {
    name: 'Invalid - phone number',
    message: 'Please call me at 123-456-7890 to discuss the project.',
    shouldPass: false
  },
  {
    name: 'Invalid - email address',
    message: 'You can reach me at myemail@example.com for faster communication.',
    shouldPass: false
  },
  {
    name: 'Invalid - bank account',
    message: 'Send the payment to account number 123456789012.',
    shouldPass: false
  },
  {
    name: 'Invalid - PayPal keyword',
    message: 'Send money to my PayPal account.',
    shouldPass: false
  },
  {
    name: 'Invalid - WhatsApp keyword',
    message: 'Message me on WhatsApp for quick response.',
    shouldPass: false
  },
  {
    name: 'Invalid - credit card',
    message: 'My card number is 1234-5678-9012-3456.',
    shouldPass: false
  },
  {
    name: 'Invalid - contact keyword',
    message: 'Contact me at my personal number for details.',
    shouldPass: false
  },
  {
    name: 'Invalid - multiple violations',
    message: 'Call me at 555-1234 or email john@example.com. My bank account is 987654321.',
    shouldPass: false
  },
  {
    name: 'Valid - numbers in context',
    message: 'I can complete this in 2-3 weeks and the cost would be around $500.',
    shouldPass: true
  },
  {
    name: 'Valid - professional discussion',
    message: 'I have worked with React, Node.js, and PostgreSQL for over 3 years.',
    shouldPass: true
  }
];

console.log('\nRunning validation tests...\n');

let passed = 0;
let failed = 0;

testCases.forEach((test, index) => {
  const result = MessageValidator.validateMessage(test.message);
  const testPassed = result.valid === test.shouldPass;
  
  if (testPassed) {
    passed++;
    console.log(`✅ Test ${index + 1}: ${test.name}`);
  } else {
    failed++;
    console.log(`❌ Test ${index + 1}: ${test.name}`);
    console.log(`   Expected: ${test.shouldPass ? 'PASS' : 'FAIL'}`);
    console.log(`   Got: ${result.valid ? 'PASS' : 'FAIL'}`);
    if (!result.valid) {
      console.log(`   Violations: ${result.violations.join(', ')}`);
    }
  }
  console.log('');
});

console.log('='.repeat(60));
console.log(`RESULTS: ${passed} passed, ${failed} failed out of ${testCases.length} tests`);
console.log('='.repeat(60));

// Test detailed validation output
console.log('\n\nDETAILED VALIDATION EXAMPLES:\n');

const detailedTests = [
  'Call me at +1-555-123-4567',
  'Email: contact@example.com',
  'My account: 123456789012',
  'This is a normal message about the project timeline and deliverables.'
];

detailedTests.forEach(msg => {
  console.log(`Message: "${msg}"`);
  const result = MessageValidator.validate(msg);
  console.log(`Valid: ${result.isValid}`);
  if (!result.isValid) {
    console.log(`Violations:`);
    result.violations.forEach(v => console.log(`  - ${v}`));
    console.log(`Error Message: ${MessageValidator.getErrorMessage(result.violations)}`);
  }
  console.log('');
});
