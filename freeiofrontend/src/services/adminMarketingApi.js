import { API } from "@/Common/ServerAPI";
import axios from "axios";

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

export async function fetchMarketingCampaigns() {
  const response = await fetch(`${API.BaseUrl}/admin/marketing/campaigns`, {
    headers: getAuthHeaders(),
  });
  const data = await parseResponse(response, "Failed to load campaigns.");
  return Array.isArray(data.campaigns) ? data.campaigns : [];
}

export async function createMarketingCampaign(payload) {
  const response = await fetch(`${API.BaseUrl}/admin/marketing/campaigns`, {
    method: "POST",
    headers: getAuthHeaders(true),
    body: JSON.stringify(payload),
  });
  const data = await parseResponse(response, "Failed to create campaign.");
  return data.campaign || data.data || data;
}

export async function sendMarketingCampaign(campaignId) {
  const response = await fetch(`${API.BaseUrl}/admin/marketing/campaigns/${campaignId}/send`, {
    method: "POST",
    headers: getAuthHeaders(true),
    body: JSON.stringify({}),
  });
  return await parseResponse(response, "Failed to send campaign.");
}

export async function fetchMarketingBanners() {
  const response = await fetch(`${API.BaseUrl}/admin/marketing/banners`, {
    headers: getAuthHeaders(),
  });
  const data = await parseResponse(response, "Failed to load banners.");
  return Array.isArray(data.banners) ? data.banners : [];
}

export async function createMarketingBanner(payload) {
  const response = await fetch(`${API.BaseUrl}/admin/marketing/banners`, {
    method: "POST",
    headers: getAuthHeaders(true),
    body: JSON.stringify(payload),
  });
  const data = await parseResponse(response, "Failed to create banner.");
  return data.banner || data.data || data;
}

export async function getSeoSettings() {
  const response = await axios.get(`${API.BaseUrl}/admin/marketing/seo/settings`, {
    headers: getAuthHeaders(true),
  });
  return response.data;
}

export async function updateSeoSettings(payload) {
  const response = await axios.put(`${API.BaseUrl}/admin/marketing/seo/settings`, payload, {
    headers: getAuthHeaders(true),
  });
  return response.data;
}

export async function getSeoContent() {
  const response = await axios.get(`${API.BaseUrl}/admin/marketing/seo/content`, {
    headers: getAuthHeaders(true),
  });
  return response.data;
}

export async function updateSeoContent(entityType, entityId, payload) {
  const response = await axios.put(
    `${API.BaseUrl}/admin/marketing/seo/content/${entityType}/${entityId}`,
    payload,
    {
      headers: getAuthHeaders(true),
    }
  );
  return response.data;
}

export async function previewSeoSlug(entityType, value) {
  const response = await axios.get(`${API.BaseUrl}/admin/marketing/seo/slug-preview/${entityType}`, {
    headers: getAuthHeaders(true),
    params: { value },
  });
  return response.data;
}
