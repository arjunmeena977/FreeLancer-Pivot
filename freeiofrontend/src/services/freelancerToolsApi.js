import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:4002/api";
const TOOLS_API_URL = `${API_BASE_URL}/tools`;

const getAuthToken = () => {
  return localStorage.getItem("access_token");
};

const createAuthHeaders = () => {
  const token = getAuthToken();
  return {
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      "Content-Type": "application/json",
    },
  };
};

// Bookmarks
export const getBookmarks = async () => {
  const response = await axios.get(`${TOOLS_API_URL}/bookmarks`, createAuthHeaders());
  return response.data;
};

export const addBookmark = async (project_id) => {
  const response = await axios.post(
    `${TOOLS_API_URL}/bookmarks`,
    { project_id },
    createAuthHeaders()
  );
  return response.data;
};

export const removeBookmark = async (project_id) => {
  const response = await axios.delete(`${TOOLS_API_URL}/bookmarks/${project_id}`, createAuthHeaders());
  return response.data;
};

// Tasklists
export const getTasks = async () => {
  const response = await axios.get(`${TOOLS_API_URL}/tasks`, createAuthHeaders());
  return response.data;
};

export const createTask = async (taskData) => {
  const response = await axios.post(`${TOOLS_API_URL}/tasks`, taskData, createAuthHeaders());
  return response.data;
};

export const updateTask = async (id, taskData) => {
  const response = await axios.put(`${TOOLS_API_URL}/tasks/${id}`, taskData, createAuthHeaders());
  return response.data;
};

export const deleteTask = async (id) => {
  const response = await axios.delete(`${TOOLS_API_URL}/tasks/${id}`, createAuthHeaders());
  return response.data;
};

// Custom Lists
export const getLists = async () => {
  const response = await axios.get(`${TOOLS_API_URL}/lists`, createAuthHeaders());
  return response.data;
};

export const createList = async (listData) => {
  const response = await axios.post(`${TOOLS_API_URL}/lists`, listData, createAuthHeaders());
  return response.data;
};

export const updateList = async (id, listData) => {
  const response = await axios.put(`${TOOLS_API_URL}/lists/${id}`, listData, createAuthHeaders());
  return response.data;
};

export const deleteList = async (id) => {
  const response = await axios.delete(`${TOOLS_API_URL}/lists/${id}`, createAuthHeaders());
  return response.data;
};

// Feedback
export const submitFeedback = async (feedbackData) => {
  const response = await axios.post(`${TOOLS_API_URL}/feedback`, feedbackData, createAuthHeaders());
  return response.data;
};

export const getAllFeedback = async () => {
  const response = await axios.get(`${TOOLS_API_URL}/feedback`, createAuthHeaders());
  return response.data;
};
