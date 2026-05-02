import { API } from "@/Common/ServerAPI";

function getAuthHeaders() {
  const accessToken = localStorage.getItem("access_token");
  return { Authorization: `Bearer ${accessToken}` };
}

async function fetchJson(url) {
  const res = await fetch(url, { headers: getAuthHeaders() });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || data.message || `Request failed (${res.status})`);
  }
  return res.json();
}

export async function fetchDashboardOverview() {
  return fetchJson(`${API.BaseUrl}/admin/analytics/overview`);
}

export async function fetchRevenueBreakdown() {
  return fetchJson(`${API.BaseUrl}/admin/analytics/revenue`);
}

export async function fetchSubscriptionDetails() {
  return fetchJson(`${API.BaseUrl}/admin/analytics/subscriptions`);
}

export async function fetchTopCategories() {
  return fetchJson(`${API.BaseUrl}/admin/analytics/top-categories`);
}

export async function fetchUsersByCountry() {
  return fetchJson(`${API.BaseUrl}/admin/analytics/users-by-country`);
}

export async function fetchDisputeMetrics() {
  return fetchJson(`${API.BaseUrl}/admin/analytics/disputes`);
}

export async function fetchAssessmentFreelancers(params = {}) {
  const queryString = new URLSearchParams(params).toString();
  const url = queryString
    ? `${API.BaseUrl}/admin/analytics/skill-assessments/freelancers?${queryString}`
    : `${API.BaseUrl}/admin/analytics/skill-assessments/freelancers`;
  return fetchJson(url);
}

export async function updateFreelancerTopTenStatus(freelancerId, isTopTenPercent) {
  const res = await fetch(`${API.BaseUrl}/admin/analytics/skill-assessments/freelancers/${freelancerId}/top-10`, {
    method: "PUT",
    headers: {
      ...getAuthHeaders(),
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ is_top_ten_percent: Boolean(isTopTenPercent) }),
  });

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || data.message || `Request failed (${res.status})`);
  }

  return res.json();
}
