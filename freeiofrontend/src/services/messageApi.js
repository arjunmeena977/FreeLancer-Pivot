// Message API Service
import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://Freeio.com/api';
const MESSAGES_API_URL = `${API_BASE_URL}/messages`;

// Get auth token from localStorage
const getAuthToken = () => {
  return localStorage.getItem('access_token');
};

// Create axios instance with auth header
const createAuthHeaders = () => ({
  headers: {
    'Authorization': `Bearer ${getAuthToken()}`,
    'Content-Type': 'application/json'
  }
});

// Conversation APIs
export const createConversation = async (projectId, recipientId) => {
  const response = await axios.post(
    `${MESSAGES_API_URL}/conversations`,
    { project_id: projectId, recipient_id: recipientId },
    createAuthHeaders()
  );
  return response.data;
};

export const getConversations = async () => {
  const response = await axios.get(
    `${MESSAGES_API_URL}/conversations`,
    createAuthHeaders()
  );
  return response.data;
};

export const getConversation = async (conversationId) => {
  const response = await axios.get(
    `${MESSAGES_API_URL}/conversations/${conversationId}`,
    createAuthHeaders()
  );
  return response.data;
};

// Message APIs
export const sendMessage = async (conversationId, messageText = '', attachments = []) => {
  const response = await axios.post(
    `${MESSAGES_API_URL}/conversations/${conversationId}/messages`,
    { message_text: messageText, attachments },
    createAuthHeaders()
  );
  return response.data;
};

export const uploadMessageAttachment = async (conversationId, file) => {
  const formData = new FormData();
  formData.append('attachment', file);

  const response = await axios.post(
    `${MESSAGES_API_URL}/conversations/${conversationId}/attachments`,
    formData,
    {
      headers: {
        'Authorization': `Bearer ${getAuthToken()}`,
      }
    }
  );

  return response.data;
};

export const getMessages = async (conversationId, limit = 50, offset = 0) => {
  const response = await axios.get(
    `${MESSAGES_API_URL}/conversations/${conversationId}/messages`,
    {
      ...createAuthHeaders(),
      params: { limit, offset }
    }
  );
  return response.data;
};

export const markAsRead = async (conversationId) => {
  const response = await axios.put(
    `${MESSAGES_API_URL}/conversations/${conversationId}/read`,
    {},
    createAuthHeaders()
  );
  return response.data;
};

// Utility APIs
export const getUnreadCount = async () => {
  const response = await axios.get(
    `${MESSAGES_API_URL}/unread-count`,
    createAuthHeaders()
  );
  return response.data;
};
