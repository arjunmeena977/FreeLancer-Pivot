import React, { useMemo, useState } from "react";
import ClientDashboardLayout from "@/components/dashboard/ClientDashboardLayout";
import MobileNavigation2 from "@/components/header/MobileNavigation2";
import MetaComponent from "@/components/common/MetaComponent";
import { useAuth } from "@/context/AuthContext";

const metadata = { title: "Freeio - Wallet" };

const initialTransactions = [
  {
    id: 1,
    type: "Deposit",
    amount: 200,
    currency: "USD",
    date: "2025-01-05",
    status: "completed",
    method: "PayPal",
  },
  {
    id: 2,
    type: "Escrow Hold",
    amount: 400,
    currency: "USD",
    date: "2025-01-10",
    status: "escrow",
    method: "Project Milestone",
  },
  {
    id: 3,
    type: "Payment Release",
    amount: -150,
    currency: "USD",
    date: "2025-01-15",
    status: "completed",
    method: "Released to Freelancer",
  },
  {
    id: 4,
    type: "Deposit",
    amount: 100,
    currency: "USD",
    date: "2025-01-25",
    status: "pending",
    method: "Stripe",
  },
];

const statusBadge = (status) => {
  switch (status) {
    case "completed":
      return <span className="badge bg-success">Completed</span>;
    case "pending":
      return <span className="badge bg-warning text-dark">Pending</span>;
    case "failed":
      return <span className="badge bg-danger">Failed</span>;
    case "escrow":
      return <span className="badge bg-info text-dark">Escrow Held</span>;
    default:
      return <span className="badge bg-secondary">Unknown</span>;
  }
};

function formatDate(date) {
  return date.toISOString().slice(0, 10);
}

export default function Wallet() {
  const { user, switchAccountType } = useAuth();

  const [transactions, setTransactions] = useState(initialTransactions);
  const [amount, setAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("PayPal");
  const [showAddFundsModal, setShowAddFundsModal] = useState(false);
  const [modalError, setModalError] = useState("");
  const [isAddingFunds, setIsAddingFunds] = useState(false);
  const [isSwitchingAccount, setIsSwitchingAccount] = useState(false);
  const [switchError, setSwitchError] = useState("");

  const isSwitchAllowed = user?.user_type === "client" || user?.user_type === "freelancer";
  const targetUserType =
    user?.user_type === "client" ? "freelancer" : user?.user_type === "freelancer" ? "client" : null;
  const switchButtonLabel = targetUserType === "freelancer" ? "Switch to Freelancer" : "Switch to Client";
  const switchButtonClass = targetUserType === "freelancer" ? "btn btn-primary" : "btn btn-success";

  const walletBalance = 650;
  const escrowBalance = 400;

  const totalSpent = useMemo(() => {
    return transactions
      .filter((item) => item.amount < 0)
      .reduce((sum, item) => sum + Math.abs(item.amount), 0);
  }, [transactions]);

  const openAddFundsModal = () => {
    setModalError("");
    setShowAddFundsModal(true);
  };

  const closeAddFundsModal = () => {
    if (isAddingFunds) return;
    setShowAddFundsModal(false);
    setAmount("");
    setPaymentMethod("PayPal");
    setModalError("");
  };

  const handleAddFunds = (event) => {
    event.preventDefault();
    const normalizedAmount = Number(amount);

    if (!Number.isFinite(normalizedAmount) || normalizedAmount <= 0) {
      setModalError("Please enter a valid amount greater than 0.");
      return;
    }

    if (normalizedAmount > 100000) {
      setModalError("Amount is too high. Please use an amount up to 100000.");
      return;
    }

    try {
      setIsAddingFunds(true);
      setModalError("");

      const newTransaction = {
        id: Date.now(),
        type: "Deposit",
        amount: normalizedAmount,
        currency: "USD",
        date: formatDate(new Date()),
        status: "pending",
        method: paymentMethod,
      };

      setTransactions((prev) => [newTransaction, ...prev]);
      closeAddFundsModal();
    } finally {
      setIsAddingFunds(false);
    }
  };

  const handleAccountSwitch = async () => {
    if (!isSwitchAllowed || !targetUserType) {
      setSwitchError("Switching is allowed only between client and freelancer.");
      return;
    }

    try {
      setIsSwitchingAccount(true);
      setSwitchError("");
      await switchAccountType(targetUserType);
    } catch (error) {
      setSwitchError(error.message || "Failed to switch account type.");
    } finally {
      setIsSwitchingAccount(false);
    }
  };

  return (
    <>
      <MetaComponent meta={metadata} />
      <MobileNavigation2 />

      <ClientDashboardLayout>
        <div className="container-fluid py-4">
          <div className="d-flex flex-column flex-lg-row justify-content-between align-items-lg-start gap-3 mb-4">
            <div>
              <h1 className="h3 mb-1">Wallet</h1>
              <p className="text-muted mb-0">Manage your wallet funds, escrow balance, and transactions.</p>
            </div>

            <div className="text-lg-end">
              {isSwitchAllowed && (
                <button
                  type="button"
                  className={`${switchButtonClass} account-switch-btn`}
                  onClick={handleAccountSwitch}
                  disabled={isSwitchingAccount}
                >
                  {isSwitchingAccount ? "Switching..." : switchButtonLabel}
                </button>
              )}
              {switchError && <div className="text-danger mt-2 small">{switchError}</div>}
            </div>
          </div>

          <div className="row g-3 mb-4">
            <div className="col-md-4">
              <div className="card shadow-sm">
                <div className="card-body text-center">
                  <h6 className="text-muted">Available Balance</h6>
                  <h2 className="text-success">USD {walletBalance}</h2>
                  <button type="button" className="btn btn-dark btn-sm mt-2" onClick={openAddFundsModal}>
                    Add Funds
                  </button>
                </div>
              </div>
            </div>

            <div className="col-md-4">
              <div className="card shadow-sm">
                <div className="card-body text-center">
                  <h6 className="text-muted">Escrow Balance</h6>
                  <h2 className="text-info">USD {escrowBalance}</h2>
                  <small className="text-muted">(Held for active milestones)</small>
                </div>
              </div>
            </div>

            <div className="col-md-4">
              <div className="card shadow-sm">
                <div className="card-body text-center">
                  <h6 className="text-muted">Total Spent</h6>
                  <h2 className="text-danger">USD {totalSpent}</h2>
                </div>
              </div>
            </div>
          </div>

          <div className="card shadow-sm">
            <div className="card-body">
              <h5 className="mb-3">Transaction History</h5>

              <div className="table-responsive">
                <table className="table table-striped table-hover align-middle">
                  <thead>
                    <tr>
                      <th>Type</th>
                      <th>Date</th>
                      <th>Method</th>
                      <th>Amount</th>
                      <th>Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {transactions.map((item) => (
                      <tr key={item.id}>
                        <td><strong>{item.type}</strong></td>
                        <td>{item.date}</td>
                        <td>{item.method}</td>
                        <td className={item.amount < 0 ? "text-danger fw-bold" : "text-success fw-bold"}>
                          {item.currency} {item.amount}
                        </td>
                        <td>{statusBadge(item.status)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {showAddFundsModal && (
            <div className="wallet-modal-backdrop" onClick={closeAddFundsModal}>
              <div
                className="wallet-modal-card"
                onClick={(event) => event.stopPropagation()}
                role="dialog"
                aria-modal="true"
                aria-labelledby="wallet-add-funds-title"
              >
                <div className="wallet-modal-header">
                  <h5 id="wallet-add-funds-title" className="mb-0">Add Funds to Wallet</h5>
                  <button
                    type="button"
                    className="wallet-modal-close"
                    onClick={closeAddFundsModal}
                    aria-label="Close"
                  >
                    x
                  </button>
                </div>

                <form onSubmit={handleAddFunds}>
                  <div className="wallet-modal-body">
                    <label className="form-label">Enter Amount (USD)</label>
                    <input
                      type="number"
                      min="1"
                      className="form-control"
                      value={amount}
                      onChange={(event) => setAmount(event.target.value)}
                      placeholder="100"
                    />

                    <div className="mt-3">
                      <label className="form-label">Payment Method</label>
                      <select
                        className="form-select"
                        value={paymentMethod}
                        onChange={(event) => setPaymentMethod(event.target.value)}
                      >
                        <option>PayPal</option>
                        <option>Stripe</option>
                        <option>Bank Transfer</option>
                      </select>
                    </div>

                    {modalError && <div className="text-danger mt-2 small">{modalError}</div>}
                  </div>

                  <div className="wallet-modal-footer">
                    <button type="button" className="btn btn-secondary" onClick={closeAddFundsModal}>
                      Cancel
                    </button>
                    <button type="submit" className="btn btn-dark" disabled={isAddingFunds}>
                      {isAddingFunds ? "Adding..." : "Add Funds"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      </ClientDashboardLayout>

      <style>{`
        .wallet-modal-backdrop {
          position: fixed;
          inset: 0;
          background: rgba(0, 0, 0, 0.55);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 16px;
          z-index: 2000;
        }

        .wallet-modal-card {
          width: min(560px, 100%);
          background: #fff;
          border-radius: 12px;
          box-shadow: 0 24px 60px rgba(0, 0, 0, 0.25);
          overflow: hidden;
        }

        .wallet-modal-header {
          padding: 18px 20px;
          border-bottom: 1px solid #e9ecef;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .wallet-modal-close {
          border: none;
          background: transparent;
          font-size: 20px;
          line-height: 1;
          color: #6c757d;
          cursor: pointer;
        }

        .wallet-modal-body {
          padding: 20px;
        }

        .wallet-modal-footer {
          padding: 16px 20px;
          border-top: 1px solid #e9ecef;
          display: flex;
          justify-content: flex-end;
          gap: 10px;
        }

        .account-switch-btn,
        .account-switch-btn:hover,
        .account-switch-btn:focus,
        .account-switch-btn:active {
          color: #ffffff !important;
        }
      `}</style>
    </>
  );
}
