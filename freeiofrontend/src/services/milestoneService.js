/**
 * Milestone Service
 * Handles milestone management, payment release, and completion tracking
 */

const API_URL = import.meta.env.VITE_API_BASE_URL || "https://Freeio.com/api";

const getAuthToken = () => localStorage.getItem("access_token");

const authHeaders = () => {
  const token = getAuthToken();
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

/**
 * Create a new milestone
 * @param {object} milestoneData - Milestone details
 * @returns {Promise<object>} - Created milestone
 */
export const createMilestone = async (milestoneData) => {
  try {
    const response = await fetch(`${API_URL}/milestones/create`, {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify({
        projectId: milestoneData.projectId,
        title: milestoneData.title,
        description: milestoneData.description,
        amount: milestoneData.amount,
        dueDate: milestoneData.dueDate,
        deliverables: milestoneData.deliverables,
        status: "pending",
        order: milestoneData.order,
        createdAt: new Date(),
      }),
    });

    if (!response.ok) {
      throw new Error("Failed to create milestone");
    }

    return await response.json();
  } catch (error) {
    console.error("Error creating milestone:", error);
    throw error;
  }
};

/**
 * Update milestone
 * @param {string} milestoneId - Milestone ID
 * @param {object} updates - Fields to update
 * @returns {Promise<object>} - Updated milestone
 */
export const updateMilestone = async (milestoneId, updates) => {
  try {
    const response = await fetch(`${API_URL}/milestones/${milestoneId}`, {
      method: "PUT",
      headers: authHeaders(),
      body: JSON.stringify({
        ...updates,
        updatedAt: new Date(),
      }),
    });

    if (!response.ok) {
      throw new Error("Failed to update milestone");
    }

    return await response.json();
  } catch (error) {
    console.error("Error updating milestone:", error);
    throw error;
  }
};

/**
 * Delete milestone
 * @param {string} milestoneId - Milestone ID
 * @returns {Promise<boolean>} - Success status
 */
export const deleteMilestone = async (milestoneId) => {
  try {
    const response = await fetch(`${API_URL}/milestones/${milestoneId}`, {
      method: "DELETE",
      headers: authHeaders(),
    });

    if (!response.ok) {
      throw new Error("Failed to delete milestone");
    }

    return true;
  } catch (error) {
    console.error("Error deleting milestone:", error);
    throw error;
  }
};

/**
 * Get all milestones for a project
 * @param {string} projectId - Project ID
 * @returns {Promise<array>} - Array of milestones
 */
export const getMilestones = async (projectId) => {
  try {
    const response = await fetch(`${API_URL}/milestones/project/${projectId}`, {
      method: "GET",
      headers: authHeaders(),
    });

    if (!response.ok) {
      throw new Error("Failed to fetch milestones");
    }

    const data = await response.json();
    return data.milestones || [];
  } catch (error) {
    console.error("Error fetching milestones:", error);
    return [];
  }
};

/**
 * Mark milestone as completed
 * @param {string} milestoneId - Milestone ID
 * @param {object} completionData - Completion details
 * @returns {Promise<object>} - Updated milestone
 */
export const completeMilestone = async (milestoneId, completionData) => {
  try {
    const response = await fetch(`${API_URL}/milestones/${milestoneId}/complete`, {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify({
        completionNotes: completionData.notes,
        deliverables: completionData.deliverables,
        completedAt: new Date(),
        completedBy: completionData.userId,
      }),
    });

    if (!response.ok) {
      throw new Error("Failed to complete milestone");
    }

    return await response.json();
  } catch (error) {
    console.error("Error completing milestone:", error);
    throw error;
  }
};

/**
 * Approve milestone completion
 * @param {string} milestoneId - Milestone ID
 * @param {object} approvalData - Approval details
 * @returns {Promise<object>} - Updated milestone
 */
export const approveMilestone = async (milestoneId, approvalData) => {
  try {
    const response = await fetch(`${API_URL}/milestones/${milestoneId}/approve`, {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify({
        approvalNotes: approvalData.notes,
        approvedBy: approvalData.userId,
        approvedAt: new Date(),
      }),
    });

    if (!response.ok) {
      throw new Error("Failed to approve milestone");
    }

    return await response.json();
  } catch (error) {
    console.error("Error approving milestone:", error);
    throw error;
  }
};

/**
 * Reject milestone completion
 * @param {string} milestoneId - Milestone ID
 * @param {object} rejectionData - Rejection details
 * @returns {Promise<object>} - Updated milestone
 */
export const rejectMilestone = async (milestoneId, rejectionData) => {
  try {
    const response = await fetch(`${API_URL}/milestones/${milestoneId}/reject`, {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify({
        rejectionReason: rejectionData.reason,
        rejectedBy: rejectionData.userId,
        rejectedAt: new Date(),
        feedback: rejectionData.feedback,
      }),
    });

    if (!response.ok) {
      throw new Error("Failed to reject milestone");
    }

    return await response.json();
  } catch (error) {
    console.error("Error rejecting milestone:", error);
    throw error;
  }
};

/**
 * Release payment for milestone
 * @param {string} milestoneId - Milestone ID
 * @returns {Promise<object>} - Payment release response
 */
export const releaseMilestonePayment = async (milestoneId) => {
  try {
    const response = await fetch(
      `${API_URL}/milestones/${milestoneId}/release-payment`,
      {
        method: "POST",
        headers: authHeaders(),
      }
    );

    if (!response.ok) {
      throw new Error("Failed to release payment");
    }

    return await response.json();
  } catch (error) {
    console.error("Error releasing payment:", error);
    throw error;
  }
};

/**
 * Release final payment
 * @param {string} projectId - Project ID
 * @returns {Promise<object>} - Final payment release response
 */
export const releaseFinalPayment = async (projectId) => {
  try {
    const response = await fetch(`${API_URL}/milestones/project/${projectId}/final`, {
      method: "POST",
      headers: authHeaders(),
    });

    if (!response.ok) {
      throw new Error("Failed to release final payment");
    }

    return await response.json();
  } catch (error) {
    console.error("Error releasing final payment:", error);
    throw error;
  }
};

/**
 * Get milestone payment history
 * @param {string} projectId - Project ID
 * @returns {Promise<array>} - Payment history
 */
export const getPaymentHistory = async (projectId) => {
  try {
    const response = await fetch(
      `${API_URL}/milestones/project/${projectId}/payment-history`,
      {
        method: "GET",
        headers: authHeaders(),
      }
    );

    if (!response.ok) {
      throw new Error("Failed to fetch payment history");
    }

    const data = await response.json();
    return data.payments || [];
  } catch (error) {
    console.error("Error fetching payment history:", error);
    return [];
  }
};

/**
 * Get project progress
 * @param {string} projectId - Project ID
 * @returns {Promise<object>} - Project progress details
 */
export const getProjectProgress = async (projectId) => {
  try {
    const response = await fetch(`${API_URL}/milestones/project/${projectId}/progress`, {
      method: "GET",
      headers: authHeaders(),
    });

    if (!response.ok) {
      throw new Error("Failed to fetch project progress");
    }

    return await response.json();
  } catch (error) {
    console.error("Error fetching project progress:", error);
    return {
      completed: 0,
      inProgress: 0,
      pending: 0,
      total: 0,
      progressPercentage: 0,
    };
  }
};

/**
 * Validate milestone data
 * @param {object} milestoneData - Milestone data to validate
 * @returns {object} - Validation result
 */
export const validateMilestoneData = (milestoneData) => {
  const errors = {};

  if (!milestoneData.title || milestoneData.title.trim().length === 0) {
    errors.title = "Title is required";
  }

  if (!milestoneData.amount || milestoneData.amount <= 0) {
    errors.amount = "Amount must be greater than 0";
  }

  if (!milestoneData.dueDate) {
    errors.dueDate = "Due date is required";
  }

  const dueDate = new Date(milestoneData.dueDate);
  if (dueDate < new Date()) {
    errors.dueDate = "Due date cannot be in the past";
  }

  if (!milestoneData.description || milestoneData.description.trim().length < 10) {
    errors.description = "Description must be at least 10 characters";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};

/**
 * Calculate milestone statistics
 * @param {array} milestones - Array of milestones
 * @returns {object} - Statistics
 */
export const calculateMilestoneStats = (milestones) => {
  if (!milestones || milestones.length === 0) {
    return {
      total: 0,
      completed: 0,
      inProgress: 0,
      pending: 0,
      totalAmount: 0,
      releasedAmount: 0,
      pendingAmount: 0,
      progressPercentage: 0,
    };
  }

  const completed = milestones.filter((m) => m.status === "completed").length;
  const inProgress = milestones.filter((m) => m.status === "in_progress").length;
  const pending = milestones.filter((m) => m.status === "pending").length;
  const total = milestones.length;

  const totalAmount = milestones.reduce((sum, m) => sum + (m.amount || 0), 0);
  const releasedAmount = milestones
    .filter((m) => m.status === "completed" && m.paymentReleased)
    .reduce((sum, m) => sum + (m.amount || 0), 0);
  const pendingAmount = totalAmount - releasedAmount;

  return {
    total,
    completed,
    inProgress,
    pending,
    totalAmount,
    releasedAmount,
    pendingAmount,
    progressPercentage: total > 0 ? Math.round((completed / total) * 100) : 0,
  };
};

// ============================
// ESCROW API FUNCTIONS
// ============================

/**
 * Fund escrow for a project (client only)
 * @param {string} projectId - Project ID
 * @param {number} amount - Amount to deposit
 * @param {string} [notes] - Optional notes
 * @returns {Promise<object>} - Escrow deposit result
 */
export const fundEscrow = async (projectId, amount, notes) => {
  try {
    const response = await fetch(`${API_URL}/client/escrow/fund`, {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify({ projectId, amount, notes }),
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(err.error || "Failed to fund escrow");
    }

    return await response.json();
  } catch (error) {
    console.error("Error funding escrow:", error);
    throw error;
  }
};

/**
 * Get escrow summary for a project
 * @param {string} projectId - Project ID
 * @param {string} [role] - "client" or "freelancer"
 * @returns {Promise<object>} - Escrow summary
 */
export const getProjectEscrow = async (projectId, role = "client") => {
  try {
    const base = role === "freelancer" ? "freelancer" : "client";
    const response = await fetch(`${API_URL}/${base}/escrow/${projectId}`, {
      method: "GET",
      headers: authHeaders(),
    });

    if (!response.ok) {
      throw new Error("Failed to fetch escrow info");
    }

    return await response.json();
  } catch (error) {
    console.error("Error fetching escrow:", error);
    return null;
  }
};

// ============================
// INVOICE API FUNCTIONS
// ============================

/**
 * Get all invoices for the current user
 * @param {string} [role] - "client" or "freelancer"
 * @returns {Promise<array>} - Array of invoices
 */
export const getUserInvoices = async (role = "client") => {
  try {
    const base = role === "freelancer" ? "freelancer" : "client";
    const response = await fetch(`${API_URL}/${base}/invoices`, {
      method: "GET",
      headers: authHeaders(),
    });

    if (!response.ok) {
      throw new Error("Failed to fetch invoices");
    }

    const data = await response.json();
    return data.invoices || [];
  } catch (error) {
    console.error("Error fetching invoices:", error);
    return [];
  }
};

/**
 * Get a single invoice by ID
 * @param {string} invoiceId - Invoice ID
 * @param {string} [role] - "client" or "freelancer"
 * @returns {Promise<object>} - Invoice details
 */
export const getInvoiceById = async (invoiceId, role = "client") => {
  try {
    const base = role === "freelancer" ? "freelancer" : "client";
    const response = await fetch(`${API_URL}/${base}/invoices/${invoiceId}`, {
      method: "GET",
      headers: authHeaders(),
    });

    if (!response.ok) {
      throw new Error("Failed to fetch invoice");
    }

    const data = await response.json();
    return data.invoice || null;
  } catch (error) {
    console.error("Error fetching invoice:", error);
    return null;
  }
};

/**
 * Get invoices for a specific project
 * @param {string} projectId - Project ID
 * @param {string} [role] - "client" or "freelancer"
 * @returns {Promise<array>} - Array of invoices
 */
export const getProjectInvoices = async (projectId, role = "client") => {
  try {
    const base = role === "freelancer" ? "freelancer" : "client";
    const response = await fetch(`${API_URL}/${base}/projects/${projectId}/invoices`, {
      method: "GET",
      headers: authHeaders(),
    });

    if (!response.ok) {
      throw new Error("Failed to fetch project invoices");
    }

    const data = await response.json();
    return data.invoices || [];
  } catch (error) {
    console.error("Error fetching project invoices:", error);
    return [];
  }
};

export default {
  createMilestone,
  updateMilestone,
  deleteMilestone,
  getMilestones,
  completeMilestone,
  approveMilestone,
  rejectMilestone,
  releaseMilestonePayment,
  releaseFinalPayment,
  getPaymentHistory,
  getProjectProgress,
  validateMilestoneData,
  calculateMilestoneStats,
  fundEscrow,
  getProjectEscrow,
  getUserInvoices,
  getInvoiceById,
  getProjectInvoices,
};
