import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:4002/api";
const SHOP_API_URL = `${API_BASE_URL}/shop`;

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

export const browseProducts = async (params = {}) => {
  const response = await axios.get(`${SHOP_API_URL}/products`, { params });
  return response.data;
};

export const getProductById = async (id) => {
  const response = await axios.get(`${SHOP_API_URL}/products/${id}`);
  return response.data;
};

export const createProduct = async (data) => {
  const response = await axios.post(`${SHOP_API_URL}/products`, data, createAuthHeaders());
  return response.data;
};

export const updateProduct = async (id, data) => {
  const response = await axios.put(`${SHOP_API_URL}/products/${id}`, data, createAuthHeaders());
  return response.data;
};

export const deleteProduct = async (id) => {
  const response = await axios.delete(`${SHOP_API_URL}/products/${id}`, createAuthHeaders());
  return response.data;
};

// Checkout
export const checkoutProduct = async (product_id) => {
  const response = await axios.post(
    `${SHOP_API_URL}/checkout`,
    { product_id },
    createAuthHeaders()
  );
  return response.data;
};

export const getBuyerProductOrders = async () => {
  const response = await axios.get(`${SHOP_API_URL}/orders/buyer`, createAuthHeaders());
  return response.data;
};
