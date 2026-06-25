import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { getWallet } from "@/services/freelancerApi";
import { useAuth } from "@/context/AuthContext";

export default function FreelancerRightSidebar({ overview, profile }) {
  const { user } = useAuth();
  const [walletBalance, setWalletBalance] = useState("0.00");
  const [walletCurrency, setWalletCurrency] = useState("USD");

  useEffect(() => {
    if (overview && overview.available_balance !== undefined) {
      setWalletBalance(overview.available_balance);
    } else if (user) {
      const fetchWallet = async () => {
        try {
          const data = await getWallet();
          if (data) {
            setWalletBalance(data.available_balance || data.availableBalance || "0.00");
            setWalletCurrency(data.currency || "USD");
          }
        } catch (err) {
          console.error("Failed to fetch wallet", err);
        }
      };
      fetchWallet();
    }
  }, [user, overview]);

  // Compute profile checklist dynamically
  const checklist = [
    { label: "Add your professional title", done: !!profile?.title, path: "/freelancerpages/profile" },
    { label: "Write a short profile bio", done: !!profile?.bio, path: "/freelancerpages/profile" },
    { label: "Specify your hourly rate", done: !!profile?.hourly_rate, path: "/freelancerpages/profile" },
    { label: "Specify your location", done: !!profile?.location, path: "/freelancerpages/profile" },
    { label: "Add your phone number", done: !!profile?.phone, path: "/freelancerpages/profile" },
  ];

  const completedCount = checklist.filter(item => item.done).length;
  const progressPct = Math.round((completedCount / checklist.length) * 100);

  return (
    <div className="freelancer-right-sidebar">
      {/* Account Setup Progress */}
      <div className="card border shadow-sm mb-4 rounded bg-white">
        <div className="card-body p-4">
          <div className="d-flex justify-content-between align-items-center mb-2">
            <h6 className="fw-bold mb-0">Set up your account</h6>
            <span className="text-muted fw-semibold" style={{ fontSize: '14px' }}>{progressPct}% done</span>
          </div>
          <div className="progress mb-3" style={{ height: '8px' }}>
            <div 
              className={`progress-bar ${progressPct === 100 ? 'bg-success' : 'bg-primary'}`} 
              role="progressbar" 
              style={{ width: `${progressPct}%` }} 
              aria-valuenow={progressPct} 
              aria-valuemin="0" 
              aria-valuemax="100"
            />
          </div>
          <p className="text-muted mb-4 small">
            Having a complete verified account will increase the chances of getting jobs.
          </p>
          
          <h6 className="fw-bold mb-3 text-dark" style={{ fontSize: '14px' }}>Profile Setup Checklist:</h6>
          
          {checklist.map((item, index) => (
            <Link 
              key={index} 
              to={item.path} 
              className={`d-flex justify-content-between align-items-center p-3 mb-2 rounded border text-decoration-none transition-all ${
                item.done 
                  ? "bg-success bg-opacity-5 border-success text-success-emphasis" 
                  : "bg-light border-light text-muted"
              }`}
              style={{ fontSize: '14px', transition: 'all 0.2s' }}
            >
              <div className="d-flex align-items-center gap-2">
                <i className={item.done ? "fas fa-check-circle text-success" : "far fa-circle text-muted"} />
                <span className={item.done ? "text-decoration-line-through text-muted" : "fw-medium"}>
                  {item.label}
                </span>
              </div>
              <span className="small text-muted">{item.done ? "Done" : "Pending"}</span>
            </Link>
          ))}
        </div>
      </div>

      {/* Balance */}
      <div className="card border shadow-sm rounded bg-white">
        <div className="card-body p-4">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h6 className="fw-bold mb-0">Balance</h6>
            <Link to="/freelancerpages/wallet" className="text-primary fw-bold text-decoration-none small">
              <i className="flaticon-plus me-1" /> View Wallet
            </Link>
          </div>
          <div className="d-flex justify-content-between align-items-center p-3 bg-light rounded">
            <div className="d-flex align-items-center gap-2">
              <span className="fw-semibold text-muted">Available</span>
            </div>
            <span className="fw-bold fs-5 text-success">
              {new Intl.NumberFormat("en-US", { style: "currency", currency: walletCurrency }).format(Number(walletBalance))}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
