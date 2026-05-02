"use client";

import { useEffect, useMemo, useState } from "react";
import { API } from "@/Common/ServerAPI";
import AdminDashboardLayout from "../../../../components/dashboard/AdminDashboardLayout";

function toAmount(value) {
  return Number(value || 0);
}

function toCurrency(value) {
  return `$${Number(value || 0).toLocaleString()}`;
}

function toDateKey(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString().slice(0, 10);
}

export default function FinanceReports() {
  const [transactions, setTransactions] = useState([]);
  const [withdrawals, setWithdrawals] = useState([]);
  const [refunds, setRefunds] = useState([]);
  const [apiError, setApiError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const loadData = async () => {
      try {
        const accessToken = localStorage.getItem("access_token");
        if (!accessToken) {
          setApiError("Please login to load reports.");
          return;
        }

        const [transactionsRes, withdrawalsRes, refundsRes] = await Promise.all([
          fetch(`${API.BaseUrl}/admin/finance/transactions`, {
            headers: { Authorization: `Bearer ${accessToken}` },
          }),
          fetch(`${API.BaseUrl}/admin/finance/withdrawals`, {
            headers: { Authorization: `Bearer ${accessToken}` },
          }),
          fetch(`${API.BaseUrl}/admin/finance/refunds`, {
            headers: { Authorization: `Bearer ${accessToken}` },
          }),
        ]);

        const transactionsData = await transactionsRes.json();
        const withdrawalsData = await withdrawalsRes.json();
        const refundsData = await refundsRes.json();

        if (!transactionsRes.ok) {
          throw new Error(transactionsData.error || transactionsData.message || "Failed to load transactions.");
        }
        if (!withdrawalsRes.ok) {
          throw new Error(withdrawalsData.error || withdrawalsData.message || "Failed to load withdrawals.");
        }
        if (!refundsRes.ok) {
          throw new Error(refundsData.error || refundsData.message || "Failed to load refunds.");
        }

        if (isMounted) {
          setTransactions(Array.isArray(transactionsData.transactions) ? transactionsData.transactions : []);
          setWithdrawals(Array.isArray(withdrawalsData.withdrawals) ? withdrawalsData.withdrawals : []);
          setRefunds(Array.isArray(refundsData.refunds) ? refundsData.refunds : []);
        }
      } catch (error) {
        if (isMounted) {
          setApiError(error.message || "Failed to load finance reports.");
        }
      }
    };

    loadData();

    return () => {
      isMounted = false;
    };
  }, []);

  const { summary, reports } = useMemo(() => {
    const revenue = transactions
      .filter((item) => item.status === "completed" && (item.type === "credit" || item.type === "release"))
      .reduce((sum, item) => sum + toAmount(item.amount), 0);

    const payouts = withdrawals
      .filter((item) => item.status === "completed")
      .reduce((sum, item) => sum + toAmount(item.amount), 0);

    const refundsAmount = refunds
      .filter((item) => item.status === "completed")
      .reduce((sum, item) => sum + toAmount(item.amount), 0);

    const netProfit = revenue - payouts - refundsAmount;

    const dateMap = new Map();

    const ensureDate = (dateKey) => {
      if (!dateMap.has(dateKey)) {
        dateMap.set(dateKey, {
          date: dateKey,
          revenue: 0,
          payouts: 0,
          refunds: 0,
          profit: 0,
        });
      }
      return dateMap.get(dateKey);
    };

    transactions.forEach((item) => {
      const dateKey = toDateKey(item.date);
      if (!dateKey) return;
      const row = ensureDate(dateKey);
      if (item.status === "completed" && (item.type === "credit" || item.type === "release")) {
        row.revenue += toAmount(item.amount);
      }
    });

    withdrawals.forEach((item) => {
      const dateKey = toDateKey(item.date);
      if (!dateKey) return;
      const row = ensureDate(dateKey);
      if (item.status === "completed") {
        row.payouts += toAmount(item.amount);
      }
    });

    refunds.forEach((item) => {
      const dateKey = toDateKey(item.date);
      if (!dateKey) return;
      const row = ensureDate(dateKey);
      if (item.status === "completed") {
        row.refunds += toAmount(item.amount);
      }
    });

    const rows = Array.from(dateMap.values())
      .map((item) => ({
        ...item,
        profit: item.revenue - item.payouts - item.refunds,
      }))
      .sort((a, b) => (a.date < b.date ? 1 : -1))
      .slice(0, 15);

    return {
      summary: {
        totalRevenue: revenue,
        totalPayouts: payouts,
        totalRefunds: refundsAmount,
        netProfit,
      },
      reports: rows,
    };
  }, [transactions, withdrawals, refunds]);

  return (
    <AdminDashboardLayout adminRole="finance_admin">
      <div className="dashboard__content">
        <div className="row pb30">
          <div className="col-lg-12">
            <div className="dashboard_box">
              <h2>Financial Reports</h2>
              <p className="text">View revenue, payouts, refunds and net profit</p>
            </div>
          </div>
        </div>

        <div className="row mb30">
          <div className="col-md-3">
            <div className="stat_box success">
              <p>Total Revenue</p>
              <h3>{toCurrency(summary.totalRevenue)}</h3>
            </div>
          </div>

          <div className="col-md-3">
            <div className="stat_box danger">
              <p>Total Payouts</p>
              <h3>{toCurrency(summary.totalPayouts)}</h3>
            </div>
          </div>

          <div className="col-md-3">
            <div className="stat_box warning">
              <p>Total Refunds</p>
              <h3>{toCurrency(summary.totalRefunds)}</h3>
            </div>
          </div>

          <div className="col-md-3">
            <div className="stat_box primary">
              <p>Net Profit</p>
              <h3>{toCurrency(summary.netProfit)}</h3>
            </div>
          </div>
        </div>

        <div className="row">
          <div className="col-lg-12">
            <div className="dashboard_box">
              <h5 className="mb20">Daily Report</h5>

              {apiError && <div className="text-danger mb10">{apiError}</div>}

              <div className="dashboard_table">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Revenue</th>
                      <th>Payouts</th>
                      <th>Refunds</th>
                      <th>Net Profit</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reports.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="text-center text-muted">
                          No report data found.
                        </td>
                      </tr>
                    ) : (
                      reports.map((row) => (
                        <tr key={row.date}>
                          <td>{row.date}</td>
                          <td className="text-success">{toCurrency(row.revenue)}</td>
                          <td className="text-danger">{toCurrency(row.payouts)}</td>
                          <td className="text-warning">{toCurrency(row.refunds)}</td>
                          <td className="text-primary">{toCurrency(row.profit)}</td>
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
