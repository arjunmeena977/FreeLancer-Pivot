import axios from "axios";

const API_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:2004/api";

export const getPublicFreelancerProfile = async (identifier, options = {}) => {
  try {
    const endpoint = options.bySlug
      ? `${API_URL}/public/freelancer/slug/${identifier}`
      : `${API_URL}/public/freelancer/${identifier}`;
    const response = await axios.get(endpoint);
    return response.data;
  } catch (error) {
    console.error("Error fetching freelancer profile:", error);
    throw error;
  }
};

export const getPublicProjectBySlug = async (slug) => {
  const response = await axios.get(`${API_URL}/public/projects/slug/${slug}`);
  return response.data;
};

export const getPublicBlogBySlug = async (slug) => {
  const response = await axios.get(`${API_URL}/public/blogs/slug/${slug}`);
  return response.data;
};

export const browsePublicFreelancers = async (params = {}) => {
  try {
    const apiParams = { type: 'freelancers', ...params };
    const response = await axios.get(`${API_URL}/search`, { params: apiParams });
    const result = response.data;
    if (result.success) {
      const limit = result.pagination?.limit || 20;
      const offset = result.pagination?.offset || 0;
      const total = result.data.total || 0;
      return {
        data: result.data.freelancers || [],
        total: total,
        limit: limit,
        offset: offset,
        totalPages: Math.ceil(total / limit),
        currentPage: Math.floor(offset / limit) + 1
      };
    }
    return { data: [], total: 0 };
  } catch (error) {
    console.error("Public freelancers fetch error:", error);
    return { data: [], total: 0 };
  }
};

