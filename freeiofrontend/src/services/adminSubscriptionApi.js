import { API } from "@/Common/ServerAPI";

function getAuthHeaders() {
  const accessToken = localStorage.getItem("access_token");
  return {
    Authorization: `Bearer ${accessToken}`,
    "Content-Type": "application/json",
  };
}

async function fetchJson(url, options = {}) {
  const res = await fetch(url, { headers: getAuthHeaders(), ...options });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || data.message || `Request failed (${res.status})`);
  }
  return data;
}

export async function getSubscriptionPlans() {
  return fetchJson(`${API.BaseUrl}/admin/subscriptions/plans`);
}

export async function getSubscriptionPlanById(id) {
  return fetchJson(`${API.BaseUrl}/admin/subscriptions/plans/${id}`);
}

export async function createSubscriptionPlan(planData) {
  return fetchJson(`${API.BaseUrl}/admin/subscriptions/plans`, {
    method: "POST",
    body: JSON.stringify(planData),
  });
}

export async function updateSubscriptionPlan(id, planData) {
  return fetchJson(`${API.BaseUrl}/admin/subscriptions/plans/${id}`, {
    method: "PUT",
    body: JSON.stringify(planData),
  });
}

export async function deleteSubscriptionPlan(id) {
  return fetchJson(`${API.BaseUrl}/admin/subscriptions/plans/${id}`, {
    method: "DELETE",
  });
}

export async function togglePlanStatus(id) {
  return fetchJson(`${API.BaseUrl}/admin/subscriptions/plans/${id}/toggle`, {
    method: "PUT",
  });
}
