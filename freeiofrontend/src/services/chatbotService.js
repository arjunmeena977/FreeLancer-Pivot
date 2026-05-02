// API service for chatbot communication
// This file can be used to connect to backend or third-party AI services

const API_BASE_URL = import.meta.env.VITE_CHATBOT_API_URL || import.meta.env.VITE_API_BASE_URL?.replace('/api', '');

if (!API_BASE_URL) {
  console.warn('VITE_CHATBOT_API_URL is not configured, chatbot may not work');
}
const AI_SERVICE = import.meta.env.VITE_AI_SERVICE || "mock"; // "openai", "azure", "custom", "mock"

/**
 * Send message to chatbot API
 * @param {string} message - User message
 * @param {array} conversationHistory - Previous messages in conversation
 * @returns {Promise<string>} - Bot response
 */
export const sendChatMessage = async (message, conversationHistory = []) => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/chatbot/message`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        message,
        conversationHistory,
        service: AI_SERVICE,
      }),
    });

    if (!response.ok) {
      throw new Error(`API Error: ${response.status}`);
    }

    const data = await response.json();
    return data.response || "Sorry, I couldn't process that.";
  } catch (error) {
    console.error("Chatbot API Error:", error);
    return "Sorry, I'm having trouble connecting. Please try again later.";
  }
};

/**
 * Get chatbot suggestions based on user message
 * @param {string} userInput - Current user input
 * @returns {Promise<array>} - Array of suggested responses
 */
export const getChatSuggestions = async (userInput) => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/chatbot/suggestions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        input: userInput,
      }),
    });

    if (!response.ok) {
      return [];
    }

    const data = await response.json();
    return data.suggestions || [];
  } catch (error) {
    console.error("Suggestions API Error:", error);
    return [];
  }
};

/**
 * Rate chatbot response
 * @param {string} messageId - ID of the message
 * @param {boolean} helpful - Whether response was helpful
 * @returns {Promise<boolean>} - Success status
 */
export const rateChatbotResponse = async (messageId, helpful) => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/chatbot/rate`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messageId,
        helpful,
      }),
    });

    return response.ok;
  } catch (error) {
    console.error("Rating API Error:", error);
    return false;
  }
};

/**
 * Connect to OpenAI API (requires backend proxy)
 * @param {string} message - User message
 * @returns {Promise<string>} - Bot response
 */
export const sendToOpenAI = async (message) => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/chatbot/openai`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        message,
        model: "gpt-3.5-turbo", // or "gpt-4"
        temperature: 0.7,
        max_tokens: 150,
      }),
    });

    if (!response.ok) {
      throw new Error("OpenAI API Error");
    }

    const data = await response.json();
    return data.response;
  } catch (error) {
    console.error("OpenAI Error:", error);
    return "Sorry, I'm unable to respond right now.";
  }
};

/**
 * Connect to Azure OpenAI
 * @param {string} message - User message
 * @returns {Promise<string>} - Bot response
 */
export const sendToAzureOpenAI = async (message) => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/chatbot/azure-openai`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        message,
      }),
    });

    if (!response.ok) {
      throw new Error("Azure OpenAI API Error");
    }

    const data = await response.json();
    return data.response;
  } catch (error) {
    console.error("Azure OpenAI Error:", error);
    return "Sorry, I'm unable to respond right now.";
  }
};

/**
 * Save chat conversation
 * @param {string} userId - User ID
 * @param {array} messages - Array of messages
 * @returns {Promise<boolean>} - Success status
 */
export const saveChatConversation = async (userId, messages) => {
  try {
    const response = await fetch(
      `${API_BASE_URL}/api/chatbot/save-conversation`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userId,
          messages,
          timestamp: new Date(),
        }),
      }
    );

    return response.ok;
  } catch (error) {
    console.error("Save Conversation Error:", error);
    return false;
  }
};

/**
 * Get conversation history
 * @param {string} userId - User ID
 * @returns {Promise<array>} - Array of previous conversations
 */
export const getConversationHistory = async (userId) => {
  try {
    const response = await fetch(
      `${API_BASE_URL}/api/chatbot/history/${userId}`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      }
    );

    if (!response.ok) {
      return [];
    }

    const data = await response.json();
    return data.conversations || [];
  } catch (error) {
    console.error("History API Error:", error);
    return [];
  }
};
