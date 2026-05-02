import axios from "axios";

const API_URL = import.meta.env.VITE_API_BASE_URL || "https://Freeio.com/api";

// Get auth token from localStorage
const getAuthToken = () => {
  return localStorage.getItem("access_token");
};

// Create headers with auth token
const createAuthHeaders = () => {
  const token = getAuthToken();
  return {
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  };
};

// ============================
// COMPLETE PROFILE API
// ============================

/**
 * Get complete profile data (personal info, skills, certifications, portfolio, languages)
 */
export const getCompleteProfile = async () => {
  try {
    const token = getAuthToken();
    if (!token) {
      throw new Error("Authentication token not found. Please login again.");
    }

    const response = await axios.get(
      `${API_URL}/freelancer/complete-profile`,
      createAuthHeaders()
    );
    return response.data;
  } catch (error) {
    console.error("[ProfileAPI] Get complete profile error:", error);
    if (error.response?.status === 401) {
      throw new Error("Session expired. Please login again.");
    }
    throw error.response?.data || error;
  }
};

/**
 * Update complete profile (unified API)
 * @param {Object} profileData - Contains personal_info, skills, certifications, portfolio, languages
 */
export const updateCompleteProfile = async (profileData) => {
  try {
    const token = getAuthToken();
    if (!token) {
      throw new Error("Authentication token not found. Please login again.");
    }

    const response = await axios.put(
      `${API_URL}/freelancer/complete-profile`,
      profileData,
      createAuthHeaders()
    );
    return response.data;
  } catch (error) {
    console.error("[ProfileAPI] Update complete profile error:", error);
    if (error.response?.status === 401) {
      throw new Error("Session expired. Please login again.");
    }
    throw error.response?.data || error;
  }
};

// ============================
// INDIVIDUAL PROFILE SECTIONS
// ============================

/**
 * Update personal info only
 */
export const updatePersonalInfo = async (data) => {
  try {
    const response = await axios.put(
      `${API_URL}/freelancer/profile`,
      data,
      createAuthHeaders()
    );
    return response.data;
  } catch (error) {
    console.error("[ProfileAPI] Update personal info error:", error);
    throw error.response?.data || error;
  }
};

/**
 * Get personal info
 */
export const getPersonalInfo = async () => {
  try {
    const response = await axios.get(
      `${API_URL}/freelancer/profile`,
      createAuthHeaders()
    );
    return response.data;
  } catch (error) {
    console.error("[ProfileAPI] Get personal info error:", error);
    throw error.response?.data || error;
  }
};
// ============================
// PASSWORD CHANGE
// ============================

/**
 * Change password with old password verification
 */
export const changePassword = async (passwordData) => {
  try {
    const response = await axios.post(
      `${API_URL}/freelancer/profile/change-password`,
      passwordData,
      createAuthHeaders()
    );
    return response.data;
  } catch (error) {
    console.error("[ProfileAPI] Change password error:", error);
    throw error.response?.data || error;
  }
};

// ============================
// SKILLS CRUD
// ============================

/**
 * Add a new skill
 */
export const addSkill = async (skillData) => {
  try {
    const response = await axios.post(
      `${API_URL}/freelancer/profile/skills`,
      skillData,
      createAuthHeaders()
    );
    return response.data;
  } catch (error) {
    console.error("[ProfileAPI] Add skill error:", error);
    throw error.response?.data || error;
  }
};

/**
 * Update existing skill
 */
export const updateSkill = async (skillId, skillData) => {
  try {
    const response = await axios.put(
      `${API_URL}/freelancer/profile/skills/${skillId}`,
      skillData,
      createAuthHeaders()
    );
    return response.data;
  } catch (error) {
    console.error("[ProfileAPI] Update skill error:", error);
    throw error.response?.data || error;
  }
};

/**
 * Delete a skill
 */
export const deleteSkill = async (skillId) => {
  try {
    const response = await axios.delete(
      `${API_URL}/freelancer/profile/skills/${skillId}`,
      createAuthHeaders()
    );
    return response.data;
  } catch (error) {
    console.error("[ProfileAPI] Delete skill error:", error);
    throw error.response?.data || error;
  }
};

// ============================
// EDUCATION CRUD
// ============================

/**
 * Add education record
 */
export const addEducation = async (educationData) => {
  try {
    const response = await axios.post(
      `${API_URL}/freelancer/profile/education`,
      educationData,
      createAuthHeaders()
    );
    return response.data;
  } catch (error) {
    console.error("[ProfileAPI] Add education error:", error);
    throw error.response?.data || error;
  }
};

/**
 * Update education record
 */
export const updateEducation = async (educationId, educationData) => {
  try {
    const response = await axios.put(
      `${API_URL}/freelancer/profile/education/${educationId}`,
      educationData,
      createAuthHeaders()
    );
    return response.data;
  } catch (error) {
    console.error("[ProfileAPI] Update education error:", error);
    throw error.response?.data || error;
  }
};

/**
 * Delete education record
 */
export const deleteEducation = async (educationId) => {
  try {
    const response = await axios.delete(
      `${API_URL}/freelancer/profile/education/${educationId}`,
      createAuthHeaders()
    );
    return response.data;
  } catch (error) {
    console.error("[ProfileAPI] Delete education error:", error);
    throw error.response?.data || error;
  }
};

// ============================
// WORK EXPERIENCE CRUD
// ============================

/**
 * Add work experience record
 */
export const addWorkExperience = async (experienceData) => {
  try {
    const response = await axios.post(
      `${API_URL}/freelancer/profile/work-experience`,
      experienceData,
      createAuthHeaders()
    );
    return response.data;
  } catch (error) {
    console.error("[ProfileAPI] Add work experience error:", error);
    throw error.response?.data || error;
  }
};

/**
 * Update work experience record
 */
export const updateWorkExperience = async (experienceId, experienceData) => {
  try {
    const response = await axios.put(
      `${API_URL}/freelancer/profile/work-experience/${experienceId}`,
      experienceData,
      createAuthHeaders()
    );
    return response.data;
  } catch (error) {
    console.error("[ProfileAPI] Update work experience error:", error);
    throw error.response?.data || error;
  }
};

/**
 * Delete work experience record
 */
export const deleteWorkExperience = async (experienceId) => {
  try {
    const response = await axios.delete(
      `${API_URL}/freelancer/profile/work-experience/${experienceId}`,
      createAuthHeaders()
    );
    return response.data;
  } catch (error) {
    console.error("[ProfileAPI] Delete work experience error:", error);
    throw error.response?.data || error;
  }
};

// ============================
// AWARDS CRUD
// ============================

/**
 * Add award record
 */
export const addAward = async (awardData) => {
  try {
    const response = await axios.post(
      `${API_URL}/freelancer/profile/awards`,
      awardData,
      createAuthHeaders()
    );
    return response.data;
  } catch (error) {
    console.error("[ProfileAPI] Add award error:", error);
    throw error.response?.data || error;
  }
};

/**
 * Update award record
 */
export const updateAward = async (awardId, awardData) => {
  try {
    const response = await axios.put(
      `${API_URL}/freelancer/profile/awards/${awardId}`,
      awardData,
      createAuthHeaders()
    );
    return response.data;
  } catch (error) {
    console.error("[ProfileAPI] Update award error:", error);
    throw error.response?.data || error;
  }
};

/**
 * Delete award record
 */
export const deleteAward = async (awardId) => {
  try {
    const response = await axios.delete(
      `${API_URL}/freelancer/profile/awards/${awardId}`,
      createAuthHeaders()
    );
    return response.data;
  } catch (error) {
    console.error("[ProfileAPI] Delete award error:", error);
    throw error.response?.data || error;
  }
};