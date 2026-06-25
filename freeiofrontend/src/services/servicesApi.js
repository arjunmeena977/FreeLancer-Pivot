import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:4002/api";
const SERVICES_API_URL = `${API_BASE_URL}/services`;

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

export const browseServices = async (params = {}) => {
  const response = await axios.get(SERVICES_API_URL, { params });
  return response.data;
};

export const getServiceById = async (id) => {
  const response = await axios.get(`${SERVICES_API_URL}/${id}`);
  return response.data;
};

export const createService = async (data) => {
  const response = await axios.post(SERVICES_API_URL, data, createAuthHeaders());
  return response.data;
};

export const updateService = async (id, data) => {
  const response = await axios.put(`${SERVICES_API_URL}/${id}`, data, createAuthHeaders());
  return response.data;
};

export const deleteService = async (id) => {
  const response = await axios.delete(`${SERVICES_API_URL}/${id}`, createAuthHeaders());
  return response.data;
};

// Orders
export const purchaseService = async (service_id) => {
  const response = await axios.post(
    `${SERVICES_API_URL}/orders/purchase`,
    { service_id },
    createAuthHeaders()
  );
  return response.data;
};

export const getBuyerOrders = async () => {
  const response = await axios.get(`${SERVICES_API_URL}/orders/buyer`, createAuthHeaders());
  return response.data;
};

export const getSellerOrders = async () => {
  const response = await axios.get(`${SERVICES_API_URL}/orders/seller`, createAuthHeaders());
  return response.data;
};

export const updateOrderStatus = async (id, status) => {
  const response = await axios.put(
    `${SERVICES_API_URL}/orders/${id}/status`,
    { status },
    createAuthHeaders()
  );
  return response.data;
};
