// AI Smart Systems API Service
import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://Freeio.com/api';
const AI_API_URL = `${API_BASE_URL}/ai`;

// Get auth token from localStorage
const getAuthToken = () => {
  return localStorage.getItem('access_token');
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

// ============================================================================
// Feature 1: AI Matchmaking APIs
// ============================================================================

/**
 * Get AI-generated project suggestions for freelancer
 * GET /api/ai/matchmaking/suggestions
 * @param {number} limit - Maximum number of suggestions to return
 */
export const getProjectSuggestions = async (limit = 10) => {
  const response = await axios.get(
    `${AI_API_URL}/matchmaking/suggestions?limit=${limit}`,
    createAuthHeaders()
  );
  return response.data;
};

/**
 * Generate fresh AI project suggestions
 * POST /api/ai/matchmaking/refresh
 */
export const refreshProjectSuggestions = async () => {
  const response = await axios.post(
    `${AI_API_URL}/matchmaking/refresh`,
    {},
    createAuthHeaders()
  );
  return response.data;
};

/**
 * Dismiss a project suggestion
 * POST /api/ai/matchmaking/dismiss/:projectId
 * @param {string} projectId - UUID of the project to dismiss
 */
export const dismissProjectSuggestion = async (projectId) => {
  const response = await axios.post(
    `${AI_API_URL}/matchmaking/dismiss/${projectId}`,
    {},
    createAuthHeaders()
  );
  return response.data;
};

// ============================================================================
// Feature 2: AI Proposal Assistant APIs
// ============================================================================

/**
 * Generate AI proposal for a project
 * POST /api/ai/proposal/generate
 * @param {string} projectId - UUID of the project
 */
export const generateProposal = async (projectId) => {
  const response = await axios.post(
    `${AI_API_URL}/proposal/generate`,
    { projectId },
    createAuthHeaders()
  );
  return response.data;
};

/**
 * Improve existing proposal with AI
 * POST /api/ai/proposal/improve
 * @param {string} proposal - Proposal text to improve
 */
export const improveProposal = async (proposal) => {
  const response = await axios.post(
    `${AI_API_URL}/proposal/improve`,
    { proposal },
    createAuthHeaders()
  );
  return response.data;
};

// ============================================================================
// Feature 3: Skill-Based Ranking APIs
// ============================================================================

/**
 * Get current user's ranking score
 * GET /api/ai/ranking/my-score
 */
export const getMyRanking = async () => {
  const response = await axios.get(
    `${AI_API_URL}/ranking/my-score`,
    createAuthHeaders()
  );
  return response.data;
};

/**
 * Refresh current user's ranking score
 * POST /api/ai/ranking/refresh
 */
export const refreshMyRanking = async () => {
  const response = await axios.post(
    `${AI_API_URL}/ranking/refresh`,
    {},
    createAuthHeaders()
  );
  return response.data;
};

/**
 * Get top-ranked freelancers
 * GET /api/ai/ranking/top-freelancers
 * @param {Object} options - Query options
 * @param {string} options.category - Filter by category
 * @param {number} options.limit - Maximum results (default: 50)
 * @param {number} options.minScore - Minimum score filter (default: 0)
 * @param {string} options.sortBy - Sort field (default: 'overall_score')
 */
export const getTopFreelancers = async (options = {}) => {
  const { category, limit = 50, minScore = 0, sortBy = 'overall_score' } = options;
  
  const params = new URLSearchParams();
  if (category) params.append('category', category);
  params.append('limit', limit);
  params.append('minScore', minScore);
  params.append('sortBy', sortBy);

  const response = await axios.get(
    `${AI_API_URL}/ranking/top-freelancers?${params.toString()}`
  );
  return response.data;
};

// ============================================================================
// Feature 4: AI Verification APIs
// ============================================================================

/**
 * Verify current user's profile
 * POST /api/ai/verification/verify-profile
 */
export const verifyMyProfile = async () => {
  const response = await axios.post(
    `${AI_API_URL}/verification/verify-profile`,
    {},
    createAuthHeaders()
  );
  return response.data;
};

/**
 * Verify a project
 * POST /api/ai/verification/verify-project
 * @param {string} projectId - UUID of the project
 */
export const verifyProject = async (projectId) => {
  const response = await axios.post(
    `${AI_API_URL}/verification/verify-project`,
    { projectId },
    createAuthHeaders()
  );
  return response.data;
};

/**
 * Get verification alerts (Admin only)
 * GET /api/ai/verification/alerts
 * @param {Object} options - Query options
 * @param {string} options.type - Filter by type ('profile' or 'project')
 * @param {string} options.status - Filter by status (default: 'pending')
 * @param {number} options.limit - Maximum results (default: 50)
 * @param {number} options.minConfidence - Minimum confidence (default: 0.7)
 */
export const getVerificationAlerts = async (options = {}) => {
  const { type, status = 'pending', limit = 50, minConfidence = 0.7 } = options;
  
  const params = new URLSearchParams();
  if (type) params.append('type', type);
  params.append('status', status);
  params.append('limit', limit);
  params.append('minConfidence', minConfidence);

  const response = await axios.get(
    `${AI_API_URL}/verification/alerts?${params.toString()}`,
    createAuthHeaders()
  );
  return response.data;
};

/**
 * Update verification alert status (Admin only)
 * PATCH /api/ai/verification/alerts/:verificationId
 * @param {string} verificationId - UUID of the verification
 * @param {string} status - New status ('approved', 'rejected', or 'flagged')
 */
export const updateVerificationStatus = async (verificationId, status) => {
  const response = await axios.patch(
    `${AI_API_URL}/verification/alerts/${verificationId}`,
    { status },
    createAuthHeaders()
  );
  return response.data;
};

// ============================================================================
// Export all functions as a single object (alternative usage)
// ============================================================================

const aiApi = {
  // Matchmaking
  getProjectSuggestions,
  refreshProjectSuggestions,
  dismissProjectSuggestion,
  
  // Proposal Assistant
  generateProposal,
  improveProposal,
  
  // Ranking
  getMyRanking,
  refreshMyRanking,
  getTopFreelancers,
  
  // Verification
  verifyMyProfile,
  verifyProject,
  getVerificationAlerts,
  updateVerificationStatus
};

export default aiApi;
