import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

if (!API_BASE_URL) {
  throw new Error('VITE_API_BASE_URL environment variable is not configured');
}
const CLIENT_API_URL = `${API_BASE_URL}/client`;

const getAuthToken = () => localStorage.getItem("access_token");

const createAuthHeaders = () => {
  const token = getAuthToken();
  return {
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      "Content-Type": "application/json",
    },
  };
};

const createMultipartAuthHeaders = () => {
  const token = getAuthToken();
  return {
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  };
};

export const browseFreelancers = async (params = {}) => {
  const response = await axios.get(`${CLIENT_API_URL}/freelancers/browse`, {
    ...createAuthHeaders(),
    params,
  });
  return response.data;
};

export const getClientProfile = async () => {
  const response = await axios.get(`${CLIENT_API_URL}/profile`, createAuthHeaders());
  return response.data;
};

export const updateClientProfile = async (profileData) => {
  const response = await axios.put(`${CLIENT_API_URL}/profile`, profileData, createAuthHeaders());
  return response.data;
};

export const createProject = async (projectData) => {
  const response = await axios.post(`${CLIENT_API_URL}/projects`, projectData, createAuthHeaders());
  return response.data;
};

export const getMyProjects = async (status = null) => {
  const response = await axios.get(`${CLIENT_API_URL}/projects`, {
    ...createAuthHeaders(),
    params: status ? { status } : {},
  });
  return response.data.data || response.data;
};

export const getProjectById = async (id) => {
  const response = await axios.get(`${CLIENT_API_URL}/projects/${id}`, createAuthHeaders());
  return response.data;
};

export const updateProject = async (id, projectData) => {
  const response = await axios.put(`${CLIENT_API_URL}/projects/${id}`, projectData, createAuthHeaders());
  return response.data;
};

// Contests APIs
export const createContest = async (contestData) => {
  const response = await axios.post(`${CLIENT_API_URL}/contests`, contestData, createAuthHeaders());
  return response.data?.data || response.data;
};

export const getClientContests = async () => {
  const response = await axios.get(`${CLIENT_API_URL}/contests`, createAuthHeaders());
  return response.data?.data || response.data;
};

export const getClientContestById = async (id) => {
  const response = await axios.get(`${CLIENT_API_URL}/contests/${id}`, createAuthHeaders());
  return response.data?.data || response.data;
};

export const updateClientContest = async (id, updates) => {
  const response = await axios.put(`${CLIENT_API_URL}/contests/${id}`, updates, createAuthHeaders());
  return response.data?.data || response.data;
};

export const getContestEntries = async (id) => {
  const response = await axios.get(`${CLIENT_API_URL}/contests/${id}/entries`, createAuthHeaders());
  return response.data?.data || response.data;
};

export const awardContestEntry = async (contestId, entryId) => {
  const response = await axios.put(
    `${CLIENT_API_URL}/contests/${contestId}/award/${entryId}`,
    {},
    createAuthHeaders()
  );
  return response.data?.data || response.data;
};

// Get all bids received on client's projects
export const getReceivedBids = async (status = null, project_id = null) => {
  const params = {};
  if (status) params.status = status;
  if (project_id) params.project_id = project_id;
  
  const response = await axios.get(`${CLIENT_API_URL}/bids`, {
    ...createAuthHeaders(),
    params,
  });
  return response.data.data || response.data;
};

// Update bid status (accept, reject, shortlist)
export const updateBidStatus = async (bid_id, status) => {
  const response = await axios.put(
    `${CLIENT_API_URL}/bids/${bid_id}/status`,
    { status },
    createAuthHeaders()
  );
  return response.data;
};

// Notification APIs
export const getNotifications = async (limit = 50, offset = 0) => {
  const response = await axios.get(`${CLIENT_API_URL}/notifications`, {
    ...createAuthHeaders(),
    params: { limit, offset },
  });
  return response.data.data || response.data;
};

export const getUnreadNotificationCount = async () => {
  const response = await axios.get(`${CLIENT_API_URL}/notifications/unread-count`, createAuthHeaders());
  return response.data;
};

// Analytics APIs
export const getProjectOverview = async () => {
  const response = await axios.get(`${CLIENT_API_URL}/analytics/project-overview`, createAuthHeaders());
  return response.data;
};

export const getSpendingOverview = async () => {
  const response = await axios.get(`${CLIENT_API_URL}/analytics/spending-overview`, createAuthHeaders());
  return response.data;
};

export const getSpendingTrend = async (months = 12) => {
  const response = await axios.get(`${CLIENT_API_URL}/analytics/spending-trend?months=${months}`, createAuthHeaders());
  return response.data;
};

export const getSpendingByCategory = async () => {
  const response = await axios.get(`${CLIENT_API_URL}/analytics/spending-by-category`, createAuthHeaders());
  return response.data;
};

export const getMilestoneOverview = async () => {
  const response = await axios.get(`${CLIENT_API_URL}/analytics/milestone-overview`, createAuthHeaders());
  return response.data;
};

export const getMilestonesByProject = async () => {
  const response = await axios.get(`${CLIENT_API_URL}/analytics/milestones-by-project`, createAuthHeaders());
  return response.data;
};

export const getFreelancerPerformance = async () => {
  const response = await axios.get(`${CLIENT_API_URL}/analytics/freelancer-performance`, createAuthHeaders());
  return response.data;
};

export const markNotificationAsRead = async (notification_id) => {
  const response = await axios.put(
    `${CLIENT_API_URL}/notifications/${notification_id}/read`,
    {},
    createAuthHeaders()
  );
  return response.data;
};

export const markAllNotificationsAsRead = async () => {
  const response = await axios.put(
    `${CLIENT_API_URL}/notifications/mark-all-read`,
    {},
    createAuthHeaders()
  );
  return response.data;
};

// Dispute APIs
export const getClientDisputes = async () => {
  const response = await axios.get(`${CLIENT_API_URL}/disputes`, createAuthHeaders());
  return response.data;
};

export const createClientDispute = async (payload) => {
  const response = await axios.post(`${CLIENT_API_URL}/disputes`, payload, createAuthHeaders());
  return response.data;
};

export const getClientDisputeById = async (id) => {
  const response = await axios.get(`${CLIENT_API_URL}/disputes/${id}`, createAuthHeaders());
  return response.data;
};

export const addClientDisputeEvidence = async (id, evidenceFile) => {
  const response = await axios.post(
    `${CLIENT_API_URL}/disputes/${id}/evidence`,
    { evidence_file: evidenceFile },
    createAuthHeaders()
  );
  return response.data;
};

export const addClientDisputeEvidenceFiles = async (id, files = []) => {
  const formData = new FormData();
  files.forEach((file) => {
    formData.append("document", file);
  });

  const response = await axios.post(
    `${CLIENT_API_URL}/disputes/${id}/evidence/upload`,
    formData,
    createMultipartAuthHeaders()
  );
  return response.data;
};
