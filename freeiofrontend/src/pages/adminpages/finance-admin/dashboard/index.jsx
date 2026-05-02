"use client";

import { useEffect, useMemo, useState } from "react";
import { API } from "@/Common/ServerAPI";
import AdminDashboardLayout from "../../../../components/dashboard/AdminDashboardLayout";

function toCurrency(value) {
  return `$${Number(value || 0).toLocaleString()}`;
}

function displayType(value) {
  return String(value || "").replace(/_/g, " ").replace(/\b\w/g, (char) => char.toUpperCase());
}

function formatDateTime(value) {
  if (!value) return "N/A";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "N/A";
  return date.toLocaleString();
}

export default function FinanceAdminDashboard() {
  const [transactions, setTransactions] = useState([]);
  const [payments, setPayments] = useState([]);
  const [withdrawals, setWithdrawals] = useState([]);
  const [apiError, setApiError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const loadData = async () => {
      try {
        const accessToken = localStorage.getItem("access_token");
        if (!accessToken) {
          setApiError("Please login to load dashboard data.");
          return;
        }

        const [transactionsRes, paymentsRes, withdrawalsRes] = await Promise.all([
          fetch(`${API.BaseUrl}/admin/finance/transactions`, {
            headers: { Authorization: `Bearer ${accessToken}` },
          }),
          fetch(`${API.BaseUrl}/admin/finance/payments`, {
            headers: { Authorization: `Bearer ${accessToken}` },
          }),
          fetch(`${API.BaseUrl}/admin/finance/withdrawals`, {
            headers: { Authorization: `Bearer ${accessToken}` },
          }),
        ]);

        const transactionsData = await transactionsRes.json();
        const paymentsData = await paymentsRes.json();
        const withdrawalsData = await withdrawalsRes.json();

        if (!transactionsRes.ok) {
          throw new Error(transactionsData.error || transactionsData.message || "Failed to load transactions.");
        }
        if (!paymentsRes.ok) {
          throw new Error(paymentsData.error || paymentsData.message || "Failed to load payments.");
        }
        if (!withdrawalsRes.ok) {
          throw new Error(withdrawalsData.error || withdrawalsData.message || "Failed to load withdrawals.");
        }

        if (isMounted) {
          setTransactions(Array.isArray(transactionsData.transactions) ? transactionsData.transactions : []);
          setPayments(Array.isArray(paymentsData.payments) ? paymentsData.payments : []);
          setWithdrawals(Array.isArray(withdrawalsData.withdrawals) ? withdrawalsData.withdrawals : []);
        }
      } catch (error) {
        if (isMounted) {
          setApiError(error.message || "Failed to load finance dashboard.");
        }
      }
    };

    loadData();

    return () => {
      isMounted = false;
    };
  }, []);

  const stats = useMemo(() => {
    const totalRevenue = payments
      .filter((item) => item.status === "completed")
      .reduce((sum, item) => sum + Number(item.amount || 0), 0);

    const pendingPayouts = withdrawals
      .filter((item) => item.status === "pending" || item.status === "processing")
      .reduce((sum, item) => sum + Number(item.amount || 0), 0);

    const escrowBalance = transactions
      .filter((item) => item.status === "pending")
      .reduce((sum, item) => sum + Number(item.amount || 0), 0);

    const today = new Date();
    const todayDate = today.toISOString().slice(0, 10);
    const todaysTransactions = transactions.filter((item) => {
      if (!item.date) return false;
      const date = new Date(item.date);
      if (Number.isNaN(date.getTime())) return false;
      return date.toISOString().slice(0, 10) === todayDate;
    }).length;

    return {
      totalRevenue,
      pendingPayouts,
      escrowBalance,
      todaysTransactions,
    };
  }, [transactions, payments, withdrawals]);

  const recentTransactions = useMemo(() => transactions.slice(0, 8), [transactions]);

  return (
    <AdminDashboardLayout adminRole="finance_admin">
      <div className="dashboard__content">
        <div className="row mb30">
          <div className="col-lg-12">
            <div className="dashboard_box">
              <h2>Finance Dashboard</h2>
              <p className="text">Financial overview and recent activity</p>
            </div>
          </div>
        </div>

        <div className="row">
          <div className="col-sm-6 col-xxl-3">
            <div className="stat_card success">
              <div>
                <p>Total Revenue</p>
                <h3>{toCurrency(stats.totalRevenue)}</h3>
              </div>
              <i className="flaticon-dollar"></i>
            </div>
          </div>

          <div className="col-sm-6 col-xxl-3">
            <div className="stat_card warning">
              <div>
                <p>Pending Payouts</p>
                <h3>{toCurrency(stats.pendingPayouts)}</h3>
              </div>
              <i className="flaticon-payment"></i>
            </div>
          </div>

          <div className="col-sm-6 col-xxl-3">
            <div className="stat_card primary">
              <div>
                <p>Escrow Balance</p>
                <h3>{toCurrency(stats.escrowBalance)}</h3>
              </div>
              <i className="flaticon-security"></i>
            </div>
          </div>

          <div className="col-sm-6 col-xxl-3">
            <div className="stat_card info">
              <div>
                <p>Today's Transactions</p>
                <h3>{stats.todaysTransactions}</h3>
              </div>
              <i className="flaticon-receipt"></i>
            </div>
          </div>
        </div>

        <div className="row mt30">
          <div className="col-xl-12">
            <div className="dashboard_box">
              <h4 className="mb20">Recent Transactions</h4>

              {apiError && <div className="text-danger mb10">{apiError}</div>}

              <div className="table-responsive">
                <table className="table modern_table">
                  <thead>
                    <tr>
                      <th>Transaction ID</th>
                      <th>Type</th>
                      <th>Amount</th>
                      <th>Date</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentTransactions.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="text-center text-muted">
                          No transactions found.
                        </td>
                      </tr>
                    ) : (
                      recentTransactions.map((item) => (
                        <tr key={item.id}>
                          <td>{String(item.id).slice(0, 8)}</td>
                          <td>{displayType(item.type)}</td>
                          <td className={Number(item.amount || 0) >= 0 ? "text-success" : "text-danger"}>
                            {toCurrency(item.amount)}
                          </td>
                          <td>{formatDateTime(item.date)}</td>
                          <td>
                            <span className={`badge ${item.status === "completed" ? "bg-success" : item.status === "failed" ? "bg-danger" : "bg-warning"}`}>
                              {displayType(item.status)}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AdminDashboardLayout>
  );
}
