"use client";

import { useEffect, useState } from "react";
import { API } from "@/Common/ServerAPI";
import AdminDashboardLayout from "../../../../components/dashboard/AdminDashboardLayout";

export default function FinancePayments() {
  const [payments, setPayments] = useState([]);
  const [apiError, setApiError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    let isMounted = true;

    const loadPayments = async () => {
      try {
        const accessToken = localStorage.getItem("access_token");
        if (!accessToken) {
          setApiError("Please login to load payments.");
          return;
        }

        const response = await fetch(`${API.BaseUrl}/admin/finance/payments`, {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        });
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || data.message || "Failed to load payments");
        }

        if (isMounted) {
          setPayments(Array.isArray(data.payments) ? data.payments : []);
        }
      } catch (error) {
        if (isMounted) {
          setApiError(error.message || "Failed to load payments.");
        }
      }
    };

    loadPayments();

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
        action === "complete"
          ? `${API.BaseUrl}/admin/finance/payments/${id}/complete`
          : `${API.BaseUrl}/admin/finance/payments/${id}/fail`;

      const response = await fetch(endpoint, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || data.message || "Failed to update payment.");
      }

      setPayments((prev) =>
        prev.map((p) =>
          p.id === id
            ? { ...p, status: action === "complete" ? "completed" : "failed" }
            : p
        )
      );
    } catch (error) {
      setApiError(error.message || "Failed to update payment.");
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

  return (
    <AdminDashboardLayout adminRole="finance_admin">
      <div className="dashboard__content">
        {/* Header */}
        <div className="row pb40">
          <div className="col-lg-12">
            <div className="dashboard_title_area">
              <h2>Payment Processing</h2>
              <p className="text">
                Review, process, and manage incoming payments
              </p>
            </div>
          </div>
        </div>

        {/* Payments Table */}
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
                    <th>Payer</th>
                    <th>Receiver</th>
                    <th>Project</th>
                    <th>Amount</th>
                    <th>Method</th>
                    <th>Status</th>
                    <th>Date</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {payments.map((p) => (
                    <tr key={p.id}>
                      <td>{p.id}</td>
                      <td>{p.payer}</td>
                      <td>{p.receiver}</td>
                      <td>{p.project}</td>
                      <td>${p.amount}</td>
                      <td>{p.method || "N/A"}</td>
                      <td>
                        <span className={`badge ${statusBadge(p.status)}`}>
                          {p.status}
                        </span>
                      </td>
                      <td>{p.date}</td>
                      <td>
                        {p.status === "pending" ? (
                          <>
                            <button
                              className="btn btn-sm btn-success"
                              onClick={() => updateStatus(p.id, "complete")}
                              disabled={updatingId === p.id}
                            >
                              Complete
                            </button>
                            <button
                              className="btn btn-sm btn-danger ms-2"
                              onClick={() => updateStatus(p.id, "fail")}
                              disabled={updatingId === p.id}
                            >
                              Fail
                            </button>
                          </>
                        ) : (
                          <span className="text-muted">—</span>
                        )}
                      </td>
                    </tr>
                  ))}

                  {payments.length === 0 && (
                    <tr>
                      <td colSpan="9" className="text-center">
                        No payments found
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
