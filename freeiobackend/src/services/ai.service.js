import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

class AIService {
  constructor() {
    // Initialize Google AI (Gemini) provider
    if (process.env.GOOGLE_AI_API_KEY) {
      this.apiKey = process.env.GOOGLE_AI_API_KEY;
      this.provider = 'google';
      this.model = process.env.GOOGLE_AI_MODEL || 'models/gemini-2.5-flash';
      this.baseUrl = 'https://generativelanguage.googleapis.com/v1beta';
    } else {
      console.warn('⚠️  Google AI API key is not configured. AI features will be disabled.');
      this.provider = null;
      this.apiKey = null;
    }
  }

  /**
   * Generate text completion using Google AI (Gemini)
   */
  async generateCompletion(prompt, options = {}) {
    if (!this.provider) {
      throw new Error('AI service is not configured. Please add GOOGLE_AI_API_KEY to .env file.');
    }
    
    try {
      const {
        temperature = 0.7,
        maxTokens = 1000,
        systemPrompt = 'You are a helpful AI assistant for a freelancing platform.'
      } = options;

      if (this.provider === 'google') {
        // Ensure model name has proper prefix
        const modelName = this.model.startsWith('models/') ? this.model : `models/${this.model}`;
        
        const response = await axios.post(
          `${this.baseUrl}/${modelName}:generateContent?key=${this.apiKey}`,
          {
            contents: [{
              parts: [{
                text: `${systemPrompt}\n\n${prompt}`
              }]
            }],
            generationConfig: {
              temperature,
              maxOutputTokens: maxTokens
            }
          }
        );

        return response.data.candidates[0].content.parts[0].text;
      }

      throw new Error('AI provider not configured');
    } catch (error) {
      console.error('AI generation error:', error.response?.data || error.message);
      throw new Error(`AI service error: ${error.message}`);
    }
  }

  /**
   * Generate structured JSON response
   */
  async generateJSON(prompt, schema, options = {}) {
    try {
      const systemPrompt = `${options.systemPrompt || 'You are a helpful AI assistant.'} 
IMPORTANT: Respond ONLY with valid JSON matching this schema. No other text, no markdown formatting, just pure JSON.
Schema: ${JSON.stringify(schema)}`;

      const response = await this.generateCompletion(prompt, {
        ...options,
        systemPrompt,
        temperature: 0.3 // Lower temperature for more consistent JSON
      });

      // Extract JSON from response (handle markdown code blocks if present)
      let jsonText = response.trim();
      if (jsonText.startsWith('```json')) {
        jsonText = jsonText.replace(/```json\n?/g, '').replace(/\n?```/g, '');
      } else if (jsonText.startsWith('```')) {
        jsonText = jsonText.replace(/```\n?/g, '').replace(/\n?```/g, '');
      }

      // Parse and validate JSON
      const parsed = JSON.parse(jsonText);
      return parsed;
    } catch (error) {
      console.error('AI JSON generation error:', error);
      console.error('Raw response:', error.response);
      throw new Error(`Failed to generate structured response: ${error.message}`);
    }
  }

  /**
   * Calculate similarity score between two texts (0-1)
   */
  calculateSimilarity(text1, text2) {
    // Simple Jaccard similarity for keywords
    const words1 = new Set(text1.toLowerCase().split(/\s+/));
    const words2 = new Set(text2.toLowerCase().split(/\s+/));
    
    const intersection = new Set([...words1].filter(x => words2.has(x)));
    const union = new Set([...words1, ...words2]);
    
    return union.size > 0 ? intersection.size / union.size : 0;
  }

  /**
   * Check if AI service is available
   */
  isAvailable() {
    return !!this.apiKey && !!this.provider;
  }
}

export default new AIService();
