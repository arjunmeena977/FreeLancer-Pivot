"use client";

import { useEffect, useState } from "react";
import { API } from "@/Common/ServerAPI";
import AdminDashboardLayout from "../../../../components/dashboard/AdminDashboardLayout";

export default function FinanceTransactions() {
  const [transactions, setTransactions] = useState([]);
  const [apiError, setApiError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const loadTransactions = async () => {
      try {
        const accessToken = localStorage.getItem("access_token");
        if (!accessToken) {
          setApiError("Please login to load transactions.");
          return;
        }

        const response = await fetch(`${API.BaseUrl}/admin/finance/transactions`, {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        });
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || data.message || "Failed to load transactions");
        }

        if (isMounted) {
          setTransactions(Array.isArray(data.transactions) ? data.transactions : []);
        }
      } catch (error) {
        if (isMounted) {
          setApiError(error.message || "Failed to load transactions.");
        }
      }
    };

    loadTransactions();

    return () => {
      isMounted = false;
    };
  }, []);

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

  const amountClass = (amount) =>
    amount >= 0 ? "text-success" : "text-danger";

  return (
    <AdminDashboardLayout adminRole="finance_admin">
      <div className="dashboard__content">
        {/* Header */}
        <div className="row pb40">
          <div className="col-lg-12">
            <div className="dashboard_title_area">
              <h2>Transactions</h2>
              <p className="text">
                View all platform financial transactions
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
                    <th>Type</th>
                    <th>Amount</th>
                    <th>Method</th>
                    <th>Status</th>
                    <th>Date</th>
                  </tr>
                </thead>

                <tbody>
                  {transactions.map((tx) => (
                    <tr key={tx.id}>
                      <td>{tx.id}</td>
                      <td>{tx.user}</td>
                      <td>{tx.type}</td>
                      <td className={amountClass(tx.amount)}>
                        {tx.amount >= 0 ? "+" : "-"}${Math.abs(tx.amount)}
                      </td>
                      <td>{tx.method || "N/A"}</td>
                      <td>
                        <span className={`badge ${statusBadge(tx.status)}`}>
                          {tx.status}
                        </span>
                      </td>
                      <td>{tx.date}</td>
                    </tr>
                  ))}

                  {transactions.length === 0 && (
                    <tr>
                      <td colSpan="7" className="text-center">
                        No transactions found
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
