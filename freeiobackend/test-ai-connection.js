/**
 * Test AI API Connection
 * 
 * This script verifies your AI API key is working correctly
 * Run this BEFORE implementing AI features to ensure everything is configured
 * 
 * Usage:
 *   node test-ai-connection.js
 */

import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

console.log('🔍 Testing AI API Configuration...\n');

// Check if API key is configured
const apiKey = process.env.OPENAI_API_KEY || process.env.ANTHROPIC_API_KEY || process.env.GOOGLE_AI_API_KEY;

if (!apiKey) {
  console.error('❌ No AI API key found in .env file!\n');
  console.log('Please add ONE of the following to your .env file:');
  console.log('  - OPENAI_API_KEY=sk-proj-xxxxx (Recommended)');
  console.log('  - GOOGLE_AI_API_KEY=AIzaSyxxxxx (Free tier available)');
  console.log('  - ANTHROPIC_API_KEY=sk-ant-xxxxx\n');
  process.exit(1);
}

// Determine which provider is configured
let provider = 'unknown';
let modelToUse = '';

if (process.env.OPENAI_API_KEY) {
  provider = 'OpenAI';
  modelToUse = process.env.OPENAI_MODEL || 'gpt-3.5-turbo';
  console.log('✅ OpenAI API key found');
  console.log(`📊 Model: ${modelToUse}`);
} else if (process.env.ANTHROPIC_API_KEY) {
  provider = 'Anthropic';
  modelToUse = process.env.ANTHROPIC_MODEL || 'claude-3-sonnet-20240229';
  console.log('✅ Anthropic API key found');
  console.log(`📊 Model: ${modelToUse}`);
} else if (process.env.GOOGLE_AI_API_KEY) {
  provider = 'Google';
  modelToUse = process.env.GOOGLE_AI_MODEL || 'models/gemini-2.5-flash';
  console.log('✅ Google AI API key found');
  console.log(`📊 Model: ${modelToUse}`);
}

console.log(`🤖 Provider: ${provider}\n`);

// Test the connection
async function testConnection() {
  try {
    console.log('🚀 Testing API connection...\n');

    if (provider === 'OpenAI') {
      // Test OpenAI
      const OpenAI = (await import('openai')).default;
      const client = new OpenAI({
        apiKey: process.env.OPENAI_API_KEY
      });

      const response = await client.chat.completions.create({
        model: modelToUse,
        messages: [
          {
            role: 'system',
            content: 'You are a helpful assistant for a freelancing platform.'
          },
          {
            role: 'user',
            content: 'Say "Hello! AI is working correctly." in exactly 6 words.'
          }
        ],
        max_tokens: 50,
        temperature: 0.7
      });

      const reply = response.choices[0].message.content;
      const tokensUsed = response.usage.total_tokens;
      const estimatedCost = (tokensUsed / 1000) * 0.0015; // Approximate cost for GPT-3.5

      console.log('✅ AI Response:', reply);
      console.log(`📊 Tokens used: ${tokensUsed}`);
      console.log(`💰 Estimated cost: $${estimatedCost.toFixed(6)}\n`);
      
    } else if (provider === 'Google') {
      // Test Google AI (Gemini)
      const axios = (await import('axios')).default;
      
      // Ensure model name doesn't have double "models/" prefix
      const modelName = modelToUse.startsWith('models/') ? modelToUse : `models/${modelToUse}`;
      
      const response = await axios.post(
        `https://generativelanguage.googleapis.com/v1beta/${modelName}:generateContent?key=${process.env.GOOGLE_AI_API_KEY}`,
        {
          contents: [{
            parts: [{
              text: 'Say "Hello! AI is working correctly." in exactly 6 words.'
            }]
          }]
        }
      );

      const reply = response.data.candidates[0].content.parts[0].text;
      
      console.log('✅ AI Response:', reply);
      console.log('💰 Cost: Free tier available\n');
      
    } else if (provider === 'Anthropic') {
      // Test Anthropic Claude
      const axios = (await import('axios')).default;
      
      const response = await axios.post(
        'https://api.anthropic.com/v1/messages',
        {
          model: modelToUse,
          max_tokens: 50,
          messages: [{
            role: 'user',
            content: 'Say "Hello! AI is working correctly." in exactly 6 words.'
          }]
        },
        {
          headers: {
            'x-api-key': process.env.ANTHROPIC_API_KEY,
            'anthropic-version': '2023-06-01',
            'content-type': 'application/json'
          }
        }
      );

      const reply = response.data.content[0].text;
      
      console.log('✅ AI Response:', reply);
      console.log('💰 Cost: Pay-per-use\n');
    }

    console.log('🎉 Success! Your AI API is configured correctly.\n');
    console.log('✨ Next steps:');
    console.log('   1. Run database migration: node run-ai-migration.js');
    console.log('   2. Copy AI service files from the implementation guide');
    console.log('   3. Create API controllers and routes');
    console.log('   4. Test AI endpoints with Postman');
    console.log('   5. Build frontend components\n');
    
  } catch (error) {
    console.error('❌ Connection test failed!\n');
    
    if (error.response) {
      console.error('Error status:', error.response.status);
      console.error('Error details:', error.response.data);
      
      if (error.response.status === 401) {
        console.error('\n🔑 Invalid API key! Please check your .env file.');
      } else if (error.response.status === 429) {
        console.error('\n⏱️  Rate limit exceeded. Wait a moment and try again.');
      } else if (error.response.status === 403) {
        console.error('\n🚫 Access forbidden. Check your API key permissions.');
      }
    } else if (error.code === 'ENOTFOUND') {
      console.error('\n🌐 Network error. Check your internet connection.');
    } else {
      console.error('Error message:', error.message);
      
      if (error.message.includes('Cannot find module')) {
        console.error('\n📦 Missing dependencies! Run: npm install openai axios');
      }
    }
    
    process.exit(1);
  }
}

// Run the test
testConnection()
  .then(() => {
    process.exit(0);
  })
  .catch((error) => {
    console.error('Unexpected error:', error);
    process.exit(1);
  });
