// Freelancer API Service
import axios from 'axios';
import { getPublicProjectBySlug } from './publicApi';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://Freeio.com/api';
const FREELANCER_API_URL = `${API_BASE_URL}/freelancer`;

// Get auth token from localStorage
const getAuthToken = () => {
  return localStorage.getItem('access_token');
};

const getPublicProjectsAdapter = async (params) => {
  try {
    const apiParams = { type: 'project', ...params };
    const response = await axios.get(`${API_BASE_URL}/search`, { params: apiParams });
    const result = response.data;
    if (result.success) {
      const limit = result.pagination?.limit || 20;
      const offset = result.pagination?.offset || 0;
      const total = result.data.total || 0;
      return {
        data: result.data.projects || [],
        total: total,
        limit: limit,
        offset: offset,
        totalPages: Math.ceil(total / limit),
        currentPage: Math.floor(offset / limit) + 1
      };
    }
    return { data: [], total: 0 };
  } catch (error) {
    console.error("Public projects adapter error:", error);
    return { data: [], total: 0 };
  }
};

// Create axios instance with auth header
const createAuthHeaders = () => {
  const token = getAuthToken();

  return {
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      'Content-Type': 'application/json'
    }
  };
};

const createMultipartAuthHeaders = () => {
  const token = getAuthToken();
  return {
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    }
  };
};

// Dashboard APIs
export const getDashboard = async () => {
  const response = await axios.get(`${FREELANCER_API_URL}/dashboard`, createAuthHeaders());
  return response.data;
};

export const getDashboardStats = async () => {
  const response = await axios.get(`${FREELANCER_API_URL}/dashboard/stats`, createAuthHeaders());
  return response.data;
};

// Profile APIs
export const getProfile = async () => {
  const response = await axios.get(`${FREELANCER_API_URL}/profile`, createAuthHeaders());
  return response.data;
};

export const updateProfile = async (data) => {
  const response = await axios.put(`${FREELANCER_API_URL}/profile`, data, createAuthHeaders());
  return response.data;
};

export const updateAccount = async (data) => {
  const response = await axios.put(`${FREELANCER_API_URL}/profile/account`, data, createAuthHeaders());
  return response.data;
};

// Portfolio APIs
export const getPortfolio = async () => {
  const response = await axios.get(`${FREELANCER_API_URL}/portfolio`, createAuthHeaders());
  return response.data;
};

export const createPortfolioItem = async (data) => {
  const response = await axios.post(`${FREELANCER_API_URL}/portfolio`, data, createAuthHeaders());
  return response.data;
};

export const updatePortfolioItem = async (id, data) => {
  const response = await axios.put(`${FREELANCER_API_URL}/portfolio/${id}`, data, createAuthHeaders());
  return response.data;
};

export const deletePortfolioItem = async (id) => {
  const response = await axios.delete(`${FREELANCER_API_URL}/portfolio/${id}`, createAuthHeaders());
  return response.data;
};

// Skills APIs
export const getSkills = async () => {
  const response = await axios.get(`${FREELANCER_API_URL}/skills`, createAuthHeaders());
  return response.data;
};

export const addSkill = async (data) => {
  const response = await axios.post(`${FREELANCER_API_URL}/skills`, data, createAuthHeaders());
  return response.data;
};

export const updateSkill = async (id, data) => {
  const response = await axios.put(`${FREELANCER_API_URL}/skills/${id}`, data, createAuthHeaders());
  return response.data;
};

export const deleteSkill = async (id) => {
  const response = await axios.delete(`${FREELANCER_API_URL}/skills/${id}`, createAuthHeaders());
  return response.data;
};

// Certifications APIs
export const getCertifications = async () => {
  const response = await axios.get(`${FREELANCER_API_URL}/certifications`, createAuthHeaders());
  return response.data;
};

export const addCertification = async (data) => {
  const response = await axios.post(`${FREELANCER_API_URL}/certifications`, data, createAuthHeaders());
  return response.data;
};

export const updateCertification = async (id, data) => {
  const response = await axios.put(`${FREELANCER_API_URL}/certifications/${id}`, data, createAuthHeaders());
  return response.data;
};

export const deleteCertification = async (id) => {
  const response = await axios.delete(`${FREELANCER_API_URL}/certifications/${id}`, createAuthHeaders());
  return response.data;
};

// Languages APIs
export const getLanguages = async () => {
  const response = await axios.get(`${FREELANCER_API_URL}/languages`, createAuthHeaders());
  return response.data;
};

export const addLanguage = async (data) => {
  const response = await axios.post(`${FREELANCER_API_URL}/languages`, data, createAuthHeaders());
  return response.data;
};

export const updateLanguage = async (id, data) => {
  const response = await axios.put(`${FREELANCER_API_URL}/languages/${id}`, data, createAuthHeaders());
  return response.data;
};

export const deleteLanguage = async (id) => {
  const response = await axios.delete(`${FREELANCER_API_URL}/languages/${id}`, createAuthHeaders());
  return response.data;
};

// Projects APIs
export const browseProjects = async (params = {}) => {
  try {
    const token = getAuthToken();
    if (!token) {
      return await getPublicProjectsAdapter(params);
    }
    const apiParams = { ...params };
    if (apiParams.q && !apiParams.search) {
      apiParams.search = apiParams.q;
    }
    const queryString = new URLSearchParams(apiParams).toString();
    const response = await axios.get(`${FREELANCER_API_URL}/projects/browse?${queryString}`, createAuthHeaders());
    return response.data;
  } catch (error) {
    if (error?.response?.status === 401) {
      // Clear stale auth so UI can re-authenticate cleanly
      localStorage.removeItem('access_token');
      localStorage.removeItem('refresh_token');
      return await getPublicProjectsAdapter(params);
    }
    throw error;
  }
};

export const getMatchedProjects = async (limit = 10) => {
  const response = await axios.get(`${FREELANCER_API_URL}/projects/matched?limit=${limit}`, createAuthHeaders());
  return response.data;
};

export const getActiveProjects = async () => {
  const response = await axios.get(`${FREELANCER_API_URL}/projects/active`, createAuthHeaders());
  return response.data;
};

export const getDirectOffers = async () => {
  const response = await axios.get(`${FREELANCER_API_URL}/projects/offers`, createAuthHeaders());
  return response.data;
};

export const acceptOffer = async (projectId) => {
  const response = await axios.put(`${FREELANCER_API_URL}/projects/${projectId}/accept-offer`, {}, createAuthHeaders());
  return response.data;
};

export const rejectOffer = async (projectId) => {
  const response = await axios.put(`${FREELANCER_API_URL}/projects/${projectId}/reject-offer`, {}, createAuthHeaders());
  return response.data;
};

export const getProjectById = async (id) => {
  try {
    const response = await axios.get(`${FREELANCER_API_URL}/projects/${id}`, createAuthHeaders());
    return response.data;
  } catch (error) {
    if (error?.response?.status === 401 || error?.response?.status === 404) {
      return await getPublicProjectBySlug(id);
    }
    throw error;
  }
};

// Contests APIs
export const browseContests = async (params = {}) => {
  const queryString = new URLSearchParams(params).toString();
  const response = await axios.get(
    `${FREELANCER_API_URL}/contests${queryString ? `?${queryString}` : ""}`,
    createAuthHeaders()
  );
  return response.data;
};

export const getContestById = async (contestId) => {
  const response = await axios.get(`${FREELANCER_API_URL}/contests/${contestId}`, createAuthHeaders());
  return response.data;
};

export const submitContestEntry = async (contestId, payload) => {
  const response = await axios.post(`${FREELANCER_API_URL}/contests/${contestId}/entries`, payload, createAuthHeaders());
  return response.data;
};

export const getMyContestEntries = async () => {
  const response = await axios.get(`${FREELANCER_API_URL}/contests/my-entries`, createAuthHeaders());
  return response.data;
};

export const getProjectMilestones = async (projectId) => {
  const response = await axios.get(`${FREELANCER_API_URL}/projects/${projectId}/milestones`, createAuthHeaders());
  return response.data;
};

export const updateMilestone = async (projectId, milestoneId, data) => {
  const response = await axios.put(`${FREELANCER_API_URL}/projects/${projectId}/milestones/${milestoneId}`, data, createAuthHeaders());
  return response.data;
};

// Bids APIs
export const getBids = async (status = null) => {
  const url = status ? `${FREELANCER_API_URL}/bids?status=${status}` : `${FREELANCER_API_URL}/bids`;
  console.log('[freelancerApi.getBids] Calling:', url);
  const response = await axios.get(url, createAuthHeaders());
  console.log('[freelancerApi.getBids] Response:', response.data);
  return response.data;
};

// Debug endpoint to check user info from JWT
export const debugUserInfo = async () => {
  const response = await axios.get(`${FREELANCER_API_URL}/debug/user-info`, createAuthHeaders());
  return response.data;
};

export const createBid = async (data) => {
  const response = await axios.post(`${FREELANCER_API_URL}/bids`, data, createAuthHeaders());
  return response.data;
};

export const getBidStats = async () => {
  const response = await axios.get(`${FREELANCER_API_URL}/bids/stats`, createAuthHeaders());
  return response.data;
};

export const getBidById = async (id) => {
  const response = await axios.get(`${FREELANCER_API_URL}/bids/${id}`, createAuthHeaders());
  return response.data;
};

export const getProjectBids = async (project_id) => {
  const response = await axios.get(`${FREELANCER_API_URL}/projects/${project_id}/bids`, createAuthHeaders());
  return response.data;
};

export const updateBid = async (id, data) => {
  const response = await axios.put(`${FREELANCER_API_URL}/bids/${id}`, data, createAuthHeaders());
  return response.data;
};

export const deleteBid = async (id) => {
  const response = await axios.delete(`${FREELANCER_API_URL}/bids/${id}`, createAuthHeaders());
  return response.data;
};

// Wallet APIs
export const getWallet = async () => {
  const response = await axios.get(`${FREELANCER_API_URL}/wallet`, createAuthHeaders());
  return response.data;
};

export const getTransactions = async (limit = 50, offset = 0) => {
  const response = await axios.get(`${FREELANCER_API_URL}/wallet/transactions?limit=${limit}&offset=${offset}`, createAuthHeaders());
  return response.data;
};

export const getPendingTransactions = async () => {
  const response = await axios.get(`${FREELANCER_API_URL}/wallet/pending`, createAuthHeaders());
  return response.data;
};

export const getHeldTransactions = async () => {
  const response = await axios.get(`${FREELANCER_API_URL}/wallet/held`, createAuthHeaders());
  return response.data;
};

export const addWalletFunds = async (amount, currency = 'USD') => {
  const response = await axios.post(
    `${import.meta.env.VITE_API_BASE_URL || 'https://Freeio.com/api'}/payments/wallet/checkout`,
    { amount, currency },
    createAuthHeaders()
  );
  return response.data.data; // { url, sessionId }
};

export const verifyWalletPayment = async (sessionId) => {
  const response = await axios.post(
    `${import.meta.env.VITE_API_BASE_URL || 'https://Freeio.com/api'}/payments/wallet/checkout-verify`,
    { sessionId },
    createAuthHeaders()
  );
  return response.data.data; // { wallet, transaction }
};

// Withdrawals APIs
export const getWithdrawals = async () => {
  const response = await axios.get(`${FREELANCER_API_URL}/withdrawals`, createAuthHeaders());
  return response.data;
};

export const requestWithdrawal = async (data) => {
  const response = await axios.post(`${FREELANCER_API_URL}/withdrawals`, data, createAuthHeaders());
  return response.data;
};

export const getWithdrawalById = async (id) => {
  const response = await axios.get(`${FREELANCER_API_URL}/withdrawals/${id}`, createAuthHeaders());
  return response.data;
};

// Subscriptions APIs
export const getCurrentSubscription = async () => {
  const response = await axios.get(`${API_BASE_URL}/subscriptions/current`, createAuthHeaders());
  return response.data.data?.subscription || null;
};

export const getSubscriptionPlans = async () => {
  const response = await axios.get(`${API_BASE_URL}/subscriptions/plans`, createAuthHeaders());
  return response.data.data?.plans || [];
};

// New Stripe payment flow for purchasing subscriptions
export const purchaseSubscription = async (planId, billingCycle = 'monthly', currency = 'USD') => {
  const response = await axios.post(
    `${API_BASE_URL}/subscriptions/purchase`,
    { planId, billingCycle, currency },
    createAuthHeaders()
  );
  return response.data.data; // Returns { sessionId, url, plan, billingCycle, price }
};

export const verifySubscriptionPayment = async (sessionId) => {
  const response = await axios.post(
    `${API_BASE_URL}/subscriptions/verify`,
    { sessionId },
    createAuthHeaders()
  );
  return response.data.data || null;
};

export const getSubscriptionHistory = async () => {
  const response = await axios.get(`${API_BASE_URL}/subscriptions/history`, createAuthHeaders());
  return response.data.data?.subscriptions || [];
};

export const cancelSubscription = async () => {
  const response = await axios.post(`${API_BASE_URL}/subscriptions/cancel`, {}, createAuthHeaders());
  return response.data;
};

// Analytics APIs
export const getAnalyticsOverview = async () => {
  const response = await axios.get(`${FREELANCER_API_URL}/analytics/overview`, createAuthHeaders());
  return response.data;
};

export const getBidAnalytics = async (days = 30) => {
  const response = await axios.get(`${FREELANCER_API_URL}/analytics/bids?days=${days}`, createAuthHeaders());
  return response.data;
};

export const getEarningsAnalytics = async (period = 'monthly') => {
  const response = await axios.get(`${FREELANCER_API_URL}/analytics/earnings?period=${period}`, createAuthHeaders());
  return response.data;
};

export const getRatingAnalytics = async () => {
  const response = await axios.get(`${FREELANCER_API_URL}/analytics/ratings`, createAuthHeaders());
  return response.data;
};

export const getCategoryRevenue = async () => {
  const response = await axios.get(`${FREELANCER_API_URL}/analytics/category-revenue`, createAuthHeaders());
  return response.data;
};

export const getSubscriptionUsage = async () => {
  const response = await axios.get(`${FREELANCER_API_URL}/analytics/subscription-usage`, createAuthHeaders());
  return response.data;
};

// Assessments APIs
export const getAvailableAssessments = async () => {
  const response = await axios.get(`${FREELANCER_API_URL}/assessments/available`, createAuthHeaders());
  return response.data;
};

export const getCompletedAssessments = async () => {
  const response = await axios.get(`${FREELANCER_API_URL}/assessments/completed`, createAuthHeaders());
  return response.data;
};

export const startAssessment = async (id) => {
  const response = await axios.post(`${FREELANCER_API_URL}/assessments/${id}/start`, {}, createAuthHeaders());
  return response.data;
};

export const submitAssessment = async (id, answers) => {
  const response = await axios.post(`${FREELANCER_API_URL}/assessments/${id}/submit`, { answers }, createAuthHeaders());
  return response.data;
};

export const getAssessmentCertificate = async (id) => {
  const response = await axios.get(`${FREELANCER_API_URL}/assessments/${id}/certificate`, createAuthHeaders());
  return response.data;
};

// KYC APIs
export const getKYCStatus = async () => {
  const response = await axios.get(`${FREELANCER_API_URL}/kyc`, createAuthHeaders());
  return response.data;
};

export const uploadKYCDocuments = async (data) => {
  const response = await axios.post(`${FREELANCER_API_URL}/kyc/upload-documents`, data, createAuthHeaders());
  return response.data;
};

export const uploadKYCVideo = async (videoUrl) => {
  const response = await axios.post(`${FREELANCER_API_URL}/kyc/upload-video`, { video_url: videoUrl }, createAuthHeaders());
  return response.data;
};

// Disputes APIs
export const getDisputes = async () => {
  const response = await axios.get(`${FREELANCER_API_URL}/disputes`, createAuthHeaders());
  return response.data;
};

export const createDispute = async (data) => {
  const response = await axios.post(`${FREELANCER_API_URL}/disputes`, data, createAuthHeaders());
  return response.data;
};

export const getDisputeById = async (id) => {
  const response = await axios.get(`${FREELANCER_API_URL}/disputes/${id}`, createAuthHeaders());
  return response.data;
};

export const addDisputeEvidence = async (id, evidenceFile) => {
  const response = await axios.post(`${FREELANCER_API_URL}/disputes/${id}/evidence`, { evidence_file: evidenceFile }, createAuthHeaders());
  return response.data;
};

export const addDisputeEvidenceFiles = async (id, files = []) => {
  const formData = new FormData();
  files.forEach((file) => {
    formData.append("document", file);
  });

  const response = await axios.post(
    `${FREELANCER_API_URL}/disputes/${id}/evidence/upload`,
    formData,
    createMultipartAuthHeaders()
  );
  return response.data;
};

// Settings APIs
export const getNotificationSettings = async () => {
  const response = await axios.get(`${FREELANCER_API_URL}/settings/notifications`, createAuthHeaders());
  return response.data;
};

export const updateNotificationSettings = async (data) => {
  const response = await axios.put(`${FREELANCER_API_URL}/settings/notifications`, data, createAuthHeaders());
  return response.data;
};

// Messages APIs
export const getConversations = async () => {
  const response = await axios.get(`${FREELANCER_API_URL}/messages/conversations`, createAuthHeaders());
  return response.data;
};

export const getMessages = async (conversationId, limit = 50, offset = 0) => {
  const response = await axios.get(`${FREELANCER_API_URL}/messages/${conversationId}?limit=${limit}&offset=${offset}`, createAuthHeaders());
  return response.data;
};

export const sendMessage = async (data) => {
  const response = await axios.post(`${FREELANCER_API_URL}/messages`, data, createAuthHeaders());
  return response.data;
};

export const markAsRead = async (conversationId) => {
  const response = await axios.put(`${FREELANCER_API_URL}/messages/${conversationId}/read`, {}, createAuthHeaders());
  return response.data;
};

// Project Reaction APIs
export const toggleProjectReaction = async (project_id, reaction_type) => {
  const response = await axios.post(
    `${FREELANCER_API_URL}/projects/reactions`,
    { project_id, reaction_type },
    createAuthHeaders()
  );
  return response.data;
};

export const removeProjectReaction = async (project_id) => {
  const response = await axios.delete(
    `${FREELANCER_API_URL}/projects/${project_id}/reactions`,
    createAuthHeaders()
  );
  return response.data;
};

export const getProjectReactionCounts = async (project_id) => {
  const response = await axios.get(
    `${FREELANCER_API_URL}/projects/${project_id}/reactions/counts`,
    createAuthHeaders()
  );
  return response.data;
};

export const getUserProjectReaction = async (project_id) => {
  const response = await axios.get(
    `${FREELANCER_API_URL}/projects/${project_id}/reactions/user`,
    createAuthHeaders()
  );
  return response.data;
};

export const getProjectReactions = async (project_id, reaction_type = null) => {
  const url = reaction_type 
    ? `${FREELANCER_API_URL}/projects/${project_id}/reactions?reaction_type=${reaction_type}`
    : `${FREELANCER_API_URL}/projects/${project_id}/reactions`;
  const response = await axios.get(url, createAuthHeaders());
  return response.data;
};

// Notifications APIs
export const getNotifications = async (limit = 50, offset = 0) => {
  const response = await axios.get(
    `${FREELANCER_API_URL}/notifications?limit=${limit}&offset=${offset}`, 
    createAuthHeaders()
  );
  return response.data;
};

export const getUnreadNotificationCount = async () => {
  const response = await axios.get(
    `${FREELANCER_API_URL}/notifications/unread-count`, 
    createAuthHeaders()
  );
  return response.data;
};

export const markNotificationAsRead = async (id) => {
  const response = await axios.put(
    `${FREELANCER_API_URL}/notifications/${id}/read`, 
    {}, 
    createAuthHeaders()
  );
  return response.data;
};

export const markAllNotificationsAsRead = async () => {
  const response = await axios.put(
    `${FREELANCER_API_URL}/notifications/mark-all-read`, 
    {}, 
    createAuthHeaders()
  );
  return response.data;
};

export const deleteNotification = async (id) => {
  const response = await axios.delete(
    `${FREELANCER_API_URL}/notifications/${id}`, 
    createAuthHeaders()
  );
  return response.data;
};

export const getActiveSubscriptionSale = async () => {
  const response = await axios.get(`${API_BASE_URL}/subscriptions/active-sale`);
  return response.data;
};
