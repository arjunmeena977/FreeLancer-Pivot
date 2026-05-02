import { API } from "@/Common/ServerAPI";

function getAuthHeaders(includeJson = false) {
  const accessToken = localStorage.getItem("access_token");

  if (!accessToken) {
    throw new Error("Please login to continue.");
  }

  return {
    Authorization: `Bearer ${accessToken}`,
    ...(includeJson ? { "Content-Type": "application/json" } : {}),
  };
}

async function parseResponse(response, fallbackMessage) {
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || data.message || fallbackMessage);
  }

  return data;
}

/**
 * Get all users with filters
 * @param {Object} filters - { search, role, kycStatus, status, page, limit }
 * @returns {Promise<Object>} - { users: Array, pagination: Object }
 */
export async function fetchAllUsers(filters = {}) {
  const params = new URLSearchParams();
  
  if (filters.search) params.append('search', filters.search);
  if (filters.role) params.append('role', filters.role);
  if (filters.kycStatus) params.append('kycStatus', filters.kycStatus);
  if (filters.status) params.append('status', filters.status);
  if (filters.page) params.append('page', filters.page);
  if (filters.limit) params.append('limit', filters.limit);

  const queryString = params.toString();
  const url = `${API.BaseUrl}/admin/users${queryString ? '?' + queryString : ''}`;

  const response = await fetch(url, {
    headers: getAuthHeaders(),
  });

  const data = await parseResponse(response, "Failed to load users.");
  return data;
}

/**
 * Get user by ID
 * @param {string} userId - User ID
 * @returns {Promise<Object>} - User details
 */
export async function fetchUserById(userId) {
  const response = await fetch(`${API.BaseUrl}/admin/users/${userId}`, {
    headers: getAuthHeaders(),
  });

  const data = await parseResponse(response, "Failed to load user details.");
  return data;
}

/**
 * Ban a user
 * @param {string} userId - User ID
 * @param {string} reason - Ban reason
 * @returns {Promise<Object>} - Updated user
 */
export async function banUser(userId, reason = "No reason provided") {
  const response = await fetch(`${API.BaseUrl}/admin/users/${userId}/ban`, {
    method: "PUT",
    headers: getAuthHeaders(true),
    body: JSON.stringify({ reason }),
  });

  const data = await parseResponse(response, "Failed to ban user.");
  return data;
}

/**
 * Unban a user
 * @param {string} userId - User ID
 * @returns {Promise<Object>} - Updated user
 */
export async function unbanUser(userId) {
  const response = await fetch(`${API.BaseUrl}/admin/users/${userId}/unban`, {
    method: "PUT",
    headers: getAuthHeaders(true),
    body: JSON.stringify({}),
  });

  const data = await parseResponse(response, "Failed to unban user.");
  return data;
}

/**
 * Verify KYC manually
 * @param {string} userId - User ID
 * @param {string} notes - Admin notes
 * @returns {Promise<Object>} - Updated KYC
 */
export async function verifyUserKYC(userId, notes = "") {
  const response = await fetch(`${API.BaseUrl}/admin/users/${userId}/verify-kyc`, {
    method: "PUT",
    headers: getAuthHeaders(true),
    body: JSON.stringify({ notes }),
  });

  const data = await parseResponse(response, "Failed to verify KYC.");
  return data;
}

/**
 * Reject KYC
 * @param {string} userId - User ID
 * @param {string} reason - Rejection reason
 * @returns {Promise<Object>} - Updated KYC
 */
export async function rejectUserKYC(userId, reason) {
  const response = await fetch(`${API.BaseUrl}/admin/users/${userId}/reject-kyc`, {
    method: "PUT",
    headers: getAuthHeaders(true),
    body: JSON.stringify({ reason }),
  });

  const data = await parseResponse(response, "Failed to reject KYC.");
  return data;
}
