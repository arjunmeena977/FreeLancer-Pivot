import React, { useState } from "react";
import Pagination1 from "@/components/section/Pagination1";
import DashboardNavigation from "../header/DashboardNavigation";
// NOTE: This file replaces StatementCard1 with an inline StatementRow so the
// component is self-contained for the escrow manager behaviors (approve/reject).
// Replace/mock `initialStatements` with your real API data.

const initialStatements = [
  {
    id: "txn_1",
    date: "2025-12-01",
    type: "deposit",
    detail: "Client deposit for Project X",
    price: 2000,
    amount: 2000,
    status: "cleared"
  },
  {
    id: "txn_2",
    date: "2025-12-03",
    type: "withdrawal",
    detail: "Withdrawal request: Vendor payout",
    price: 912,
    amount: 912,
    status: "pending"
  },
  {
    id: "txn_3",
    date: "2025-12-05",
    type: "withdrawal",
    detail: "Withdrawal request: Contractor A",
    price: 150,
    amount: 150,
    status: "pending"
  }
];

function StatementRow({ item, onApprove, onReject }) {
  return (
    <tr>
      <td>{item.date}</td>
      <td>{item.type}</td>
      <td>
        <div>{item.detail}</div>
        <div className="fz12 text-muted">Status: {item.status}</div>
      </td>
      <td>${item.price.toLocaleString()}</td>
      <td>
        ${item.amount.toLocaleString()}
        {item.type === "withdrawal" && (
          <div className="mt5">
            {item.status === "pending" ? (
              <>
                <button
                  className="btn btn-sm btn-success mr5"
                  onClick={() => onApprove(item.id)}
                >
                  Approve
                </button>
                <button
                  className="btn btn-sm btn-danger"
                  onClick={() => onReject(item.id)}
                >
                  Reject
                </button>
              </>
            ) : (
              <span className="fz12">{item.status}</span>
            )}
          </div>
        )}
      </td>
    </tr>
  );
}

export default function StatementInfo() {
  // local state holds statements so we can optimistically update UI when
  // approving/rejecting withdrawals.
  const [statements, setStatements] = useState(initialStatements);
  const [audit, setAudit] = useState([]); // simple audit log for actions

  const handleApprove = (id) => {
    // optimistic update: mark as 'approved' immediately
    setStatements((prev) =>
      prev.map((s) => (s.id === id ? { ...s, status: "approved" } : s))
    );

    // append to audit
    setAudit((a) => [
      { id: cryptoRandomId(), action: "approve", txn: id, at: new Date().toISOString() },
      ...a
    ]);

    // TODO: call your backend API to confirm approval
    // fetch(`/api/escrow/approve`, { method: 'POST', body: JSON.stringify({ id }) })...
    // If the backend fails, revert the change and add a failure audit entry.
  };

  const handleReject = (id) => {
    setStatements((prev) =>
      prev.map((s) => (s.id === id ? { ...s, status: "rejected" } : s))
    );

    setAudit((a) => [
      { id: cryptoRandomId(), action: "reject", txn: id, at: new Date().toISOString() },
      ...a
    ]);

    // TODO: call backend to perform rejection and optionally add a reason.
  };

  function cryptoRandomId() {
    // small helper so the example runs in browsers that support crypto
    try {
      return "log_" + crypto.getRandomValues(new Uint32Array(1))[0].toString(16);
    } catch (e) {
      return "log_" + Math.random().toString(36).slice(2, 9);
    }
  }

  // simple derived values for the statistics cards (replace with server-side
  // computed values in production)
  const netIncome = statements.reduce((acc, s) => acc + (s.type === "deposit" ? s.amount : 0), 0);
  const withdrawn = statements.reduce((acc, s) => acc + (s.type === "withdrawal" && s.status === "approved" ? s.amount : 0), 0);
  const pendingClearance = statements.reduce((acc, s) => acc + (s.type === "withdrawal" && s.status === "pending" ? s.amount : 0), 0);
  const availableForWithdrawal = netIncome - withdrawn - pendingClearance;

  return (
    <>
      <div className="dashboard__content hover-bgc-color">
        <div className="row pb40">
          <div className="col-lg-12">
            <DashboardNavigation />
          </div>
          <div className="col-lg-12">
            <div className="dashboard_title_area">
              <h2>Escrow — Statements & Withdrawal Approval</h2>
              <p className="text">Track escrowed funds, approve or reject withdrawal requests.</p>
            </div>
          </div>
        </div>

        <div className="row">
          <div className="col-sm-6 col-xxl-3">
            <div className="d-flex align-items-center justify-content-between statistics_funfact">
              <div className="details">
                <div className="fz15">Net Income</div>
                <div className="title">${netIncome.toLocaleString()}</div>
                <div className="text fz14">
                  <span className="text-thm">{statements.filter(s => s.type === 'deposit').length}</span> Deposits
                </div>
              </div>
              <div className="icon text-center">
                <i className="flaticon-income" />
              </div>
            </div>
          </div>

          <div className="col-sm-6 col-xxl-3">
            <div className="d-flex align-items-center justify-content-between statistics_funfact">
              <div className="details">
                <div className="fz15">Withdrawn</div>
                <div className="title">${withdrawn.toLocaleString()}</div>
                <div className="text fz14">
                  <span className="text-thm">{statements.filter(s=>s.type==='withdrawal'&&s.status==='approved').length}</span> Approved
                </div>
              </div>
              <div className="icon text-center">
                <i className="flaticon-withdraw" />
              </div>
            </div>
          </div>

          <div className="col-sm-6 col-xxl-3">
            <div className="d-flex align-items-center justify-content-between statistics_funfact">
              <div className="details">
                <div className="fz15">Pending Clearance</div>
                <div className="title">${pendingClearance.toLocaleString()}</div>
                <div className="text fz14">
                  <span className="text-thm">{statements.filter(s=>s.type==='withdrawal'&&s.status==='pending').length}</span> Pending
                </div>
              </div>
              <div className="icon text-center">
                <i className="flaticon-review" />
              </div>
            </div>
          </div>

          <div className="col-sm-6 col-xxl-3">
            <div className="d-flex align-items-center justify-content-between statistics_funfact">
              <div className="details">
                <div className="fz15">Available for Withdrawal</div>
                <div className="title">${availableForWithdrawal.toLocaleString()}</div>
                <div className="text fz14">
                  <span className="text-thm">{statements.length}</span> Total Txns
                </div>
              </div>
              <div className="icon text-center">
                <i className="flaticon-review-1" />
              </div>
            </div>
          </div>
        </div>

        <div className="row">
          <div className="col-xl-12">
            <div className="ps-widget bgc-white bdrs4 p30 mb30 overflow-hidden position-relative">
              <div className="packages_table table-responsive">
                <table className="table-style3 table at-savesearch">
                  <thead className="t-head">
                    <tr>
                      <th scope="col">Date</th>
                      <th scope="col">Type</th>
                      <th scope="col">Detail</th>
                      <th scope="col">Price</th>
                      <th scope="col">Amount / Actions</th>
                    </tr>
                  </thead>
                  <tbody className="t-body">
                    {statements.map((item) => (
                      <StatementRow
                        key={item.id}
                        item={item}
                        onApprove={handleApprove}
                        onReject={handleReject}
                      />
                    ))}
                  </tbody>
                </table>

                <div className="mt30">
                  <Pagination1 />
                </div>

                {/* Simple audit log for operator review */}
                <div className="mt20">
                  <h5>Audit Log</h5>
                  <ul>
                    {audit.map((a) => (
                      <li key={a.id} className="fz12 text-muted">
                        [{new Date(a.at).toLocaleString()}] {a.action.toUpperCase()} — {a.txn}
                      </li>
                    ))}
                    {audit.length === 0 && <li className="fz12 text-muted">No actions yet.</li>}
                  </ul>
                </div>

              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
