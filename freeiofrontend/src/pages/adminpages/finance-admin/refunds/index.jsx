"use client";

import { useEffect, useState } from "react";
import { API } from "@/Common/ServerAPI";
import AdminDashboardLayout from "../../../../components/dashboard/AdminDashboardLayout";

export default function FinanceRefunds() {
  const [refunds, setRefunds] = useState([]);
  const [apiError, setApiError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    let isMounted = true;

    const loadRefunds = async () => {
      try {
        const accessToken = localStorage.getItem("access_token");
        if (!accessToken) {
          setApiError("Please login to load refunds.");
          return;
        }

        const response = await fetch(`${API.BaseUrl}/admin/finance/refunds`, {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        });
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || data.message || "Failed to load refunds");
        }

        if (isMounted) {
          setRefunds(Array.isArray(data.refunds) ? data.refunds : []);
        }
      } catch (error) {
        if (isMounted) {
          setApiError(error.message || "Failed to load refunds.");
        }
      }
    };

    loadRefunds();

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
          ? `${API.BaseUrl}/admin/finance/refunds/${id}/approve`
          : `${API.BaseUrl}/admin/finance/refunds/${id}/reject`;

      const response = await fetch(endpoint, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || data.message || "Failed to update refund.");
      }

      setRefunds((prev) =>
        prev.map((r) =>
          r.id === id
            ? { ...r, status: action === "approve" ? "completed" : "failed" }
            : r
        )
      );
    } catch (error) {
      setApiError(error.message || "Failed to update refund.");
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
              <h2>Refunds</h2>
              <p className="text">
                Review and process refund requests
              </p>
            </div>
          </div>
        </div>

        {/* Refunds Table */}
        <div className="row">
          <div className="col-lg-12">
            <div className="dashboard_table">
              {apiError && (
                <div className="text-danger mb10">{apiError}</div>
              )}
              <table className="table">
                <thead>
                  <tr>
                    <th>Refund ID</th>
                    <th>Transaction</th>
                    <th>Client</th>
                    <th>Freelancer</th>
                    <th>Amount</th>
                    <th>Method</th>
                    <th>Reason</th>
                    <th>Status</th>
                    <th>Date</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {refunds.map((r) => (
                    <tr key={r.id}>
                      <td>{r.id}</td>
                      <td>{r.transactionId}</td>
                      <td>{r.user}</td>
                      <td>{r.freelancer}</td>
                      <td>${r.amount}</td>
                      <td>{r.method}</td>
                      <td>{r.reason}</td>
                      <td>
                        <span className={`badge ${statusBadge(r.status)}`}>
                          {statusLabel(r.status)}
                        </span>
                      </td>
                      <td>{r.date}</td>
                      <td>
                        {r.status === "pending" ? (
                          <>
                            <button
                              className="btn btn-sm btn-success"
                              onClick={() => updateStatus(r.id, "approve")}
                              disabled={updatingId === r.id}
                            >
                              Approve
                            </button>
                            <button
                              className="btn btn-sm btn-danger ms-2"
                              onClick={() => updateStatus(r.id, "reject")}
                              disabled={updatingId === r.id}
                            >
                              Reject
                            </button>
                          </>
                        ) : (
                          <span className="text-muted">—</span>
                        )}
                      </td>
                    </tr>
                  ))}

                  {refunds.length === 0 && (
                    <tr>
                      <td colSpan="10" className="text-center">
                        No refund requests found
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
