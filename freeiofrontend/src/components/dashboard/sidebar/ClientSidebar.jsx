import { clientDashboardNavigation } from "@/data/dashboard";
import { Link } from "react-router-dom";
import { useLocation } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "@/context/AuthContext";

export default function ClientSidebar() {
  const { pathname } = useLocation();
  const { user, switchAccountType } = useAuth();
  const [isSwitching, setIsSwitching] = useState(false);
  const [switchError, setSwitchError] = useState("");

  const isSwitchAllowed = user?.user_type === "client" || user?.user_type === "freelancer";
  const targetUserType =
    user?.user_type === "client" ? "freelancer" : user?.user_type === "freelancer" ? "client" : null;
  const switchButtonLabel = targetUserType === "freelancer" ? "Switch to Freelancer" : "Switch to Client";
  const switchButtonClass = "btn btn-sm w-100";
  const switchButtonStyle = {
    background: "#1d78d3",
    color: "#ffffff",
    border: "none",
  };

  const handleSwitchAccount = async () => {
    if (!isSwitchAllowed || !targetUserType) {
      setSwitchError("Switching is allowed only between client and freelancer.");
      return;
    }

    try {
      setIsSwitching(true);
      setSwitchError("");
      await switchAccountType(targetUserType);
    } catch (error) {
      setSwitchError(error.message || "Failed to switch account type.");
    } finally {
      setIsSwitching(false);
    }
  };

  return (
    <>
      <div className="dashboard__sidebar d-none d-lg-block">
        <div className="dashboard_sidebar_list">
          {isSwitchAllowed && (
            <div className="px-3 pt-3">
              <div className="border rounded-3 p-3 bg-white">
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <span className="fz13 text-muted">Account Mode</span>
                  <span className="badge bg-light text-dark text-capitalize">{user?.user_type}</span>
                </div>
                <button
                  type="button"
                  className={`${switchButtonClass} account-switch-btn`}
                  style={switchButtonStyle}
                  onClick={handleSwitchAccount}
                  disabled={isSwitching}
                >
                  {isSwitching ? "Switching..." : switchButtonLabel}
                </button>
                {switchError && <div className="text-danger fz12 mt-2">{switchError}</div>}
              </div>
            </div>
          )}

          <p className="fz15 fw400 ff-heading pl30">Start</p>
          {clientDashboardNavigation.slice(0, 7).map((item, i) => (
            <div key={i} className="sidebar_list_item mb-1">
              <Link
                to={item.path}
                className={`items-center ${
                  pathname === item.path ? "-is-active" : ""
                }`}
              >
                <i className={`${item.icon} mr15`} />
                {item.name}
              </Link>
            </div>
          ))}

          <p className="fz15 fw400 ff-heading pl30 mt30">Manage & Settings</p>

          {clientDashboardNavigation.slice(8, 13).map((item, i) => (

            <div key={i} className="sidebar_list_item mb-1">
              <Link
                to={item.path}
                className={`items-center ${
                  pathname === item.path ? "-is-active" : ""
                }`}
              >
                <i className={`${item.icon} mr15`} />
                {item.name}
              </Link>
            </div>
          ))}
        </div>
      </div>

      <style>{`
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
