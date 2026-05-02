"use client";

import { useEffect, useState } from "react";
import { API } from "@/Common/ServerAPI";
import AdminDashboardLayout from "../../../../components/dashboard/AdminDashboardLayout";

export default function FinanceWithdrawals() {
  const [withdrawals, setWithdrawals] = useState([]);
  const [apiError, setApiError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    let isMounted = true;

    const loadWithdrawals = async () => {
      try {
        const accessToken = localStorage.getItem("access_token");
        if (!accessToken) {
          setApiError("Please login to load withdrawals.");
          return;
        }

        const response = await fetch(`${API.BaseUrl}/admin/finance/withdrawals`, {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        });
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || data.message || "Failed to load withdrawals");
        }

        if (isMounted) {
          setWithdrawals(Array.isArray(data.withdrawals) ? data.withdrawals : []);
        }
      } catch (error) {
        if (isMounted) {
          setApiError(error.message || "Failed to load withdrawals.");
        }
      }
    };

    loadWithdrawals();

    return () => {
      isMounted = false;
    };
  }, []);

  const updateStatus = async (id, action) => {
    try {
      setUpdatingId(id);
      const accessToken = localStorage.getItem("access_token");
      if (!accessToken) {
        throw new Error("Please login to continue.");
      }

      const endpoint =
        action === "approve"
          ? `${API.BaseUrl}/admin/finance/withdrawals/${id}/approve`
          : `${API.BaseUrl}/admin/finance/withdrawals/${id}/reject`;

      const response = await fetch(endpoint, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || data.message || "Failed to update withdrawal.");
      }

      setWithdrawals((prev) =>
        prev.map((w) =>
          w.id === id
            ? { ...w, status: action === "approve" ? "completed" : "failed" }
            : w
        )
      );
    } catch (error) {
      setApiError(error.message || "Failed to update withdrawal.");
    } finally {
      setUpdatingId(null);
    }
  };

  const statusBadge = (status) => {
    switch (status) {
      case "completed":
        return "badge-success";
      case "failed":
        return "badge-danger";
      default:
        return "badge-warning";
    }
  };

  const statusLabel = (status) => {
    if (status === "completed") return "approved";
    if (status === "failed") return "rejected";
    return status;
  };

  return (
    <AdminDashboardLayout adminRole="finance_admin">
      <div className="dashboard__content">
        {/* Header */}
        <div className="row pb40">
          <div className="col-lg-12">
            <div className="dashboard_title_area">
              <h2>Withdrawal Requests</h2>
              <p className="text">
                Review, approve, or reject user withdrawal requests
              </p>
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="row">
          <div className="col-lg-12">
            <div className="dashboard_table">
              {apiError && (
                <div className="text-danger mb10">{apiError}</div>
              )}
              <table className="table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>User</th>
                    <th>Amount</th>
                    <th>Method</th>
                    <th>Account</th>
                    <th>Date</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {withdrawals.map((w) => (
                    <tr key={w.id}>
                      <td>{w.id}</td>
                      <td>{w.user}</td>
                      <td>${w.amount}</td>
                      <td>{w.method}</td>
                      <td>{w.account}</td>
                      <td>{w.date}</td>
                      <td>
                        <span className={`badge ${statusBadge(w.status)}`}>
                          {statusLabel(w.status)}
                        </span>
                      </td>
                      <td>
                        {w.status === "pending" ? (
                          <div className="action-buttons">
                            <button
                              className="btn btn-sm btn-success"
                              onClick={() => updateStatus(w.id, "approve")}
                              disabled={updatingId === w.id}
                            >
                              Approve
                            </button>
                            <button
                              className="btn btn-sm btn-danger ms-2"
                              onClick={() => updateStatus(w.id, "reject")}
                              disabled={updatingId === w.id}
                            >
                              Reject
                            </button>
                          </div>
                        ) : (
                          <span className="text-muted">—</span>
                        )}
                      </td>
                    </tr>
                  ))}

                  {withdrawals.length === 0 && (
                    <tr>
                      <td colSpan="8" className="text-center">
                        No withdrawal requests found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </AdminDashboardLayout>
  );
}
