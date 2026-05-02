import { freelancerDashboardNavigation } from "@/data/dashboard";
import { Link } from "react-router-dom";
import { useLocation } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "@/context/AuthContext";

export default function FreelancerSidebar() {
  const { pathname } = useLocation();
  const [openSubmenu, setOpenSubmenu] = useState(null);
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

  const toggleSubmenu = (id) => {
    setOpenSubmenu(openSubmenu === id ? null : id);
  };

  const onKeyToggle = (e, id) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      toggleSubmenu(id);
    }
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

          <p className="fz15 fw400 ff-heading pl30">Menu</p>

          {freelancerDashboardNavigation.map((item) => (
            <div key={item.id} className="sidebar_list_item mb-1">
              {item.submenu ? (
                <>
                  <div
                    onClick={() => toggleSubmenu(item.id)}
                    onKeyDown={(e) => onKeyToggle(e, item.id)}
                    className={`d-flex align-items-center justify-content-between cursor-pointer px-3 py-2 ${
                      pathname.startsWith(item.path) ? "-is-active" : ""
                    }`}
                    role="button"
                    tabIndex={0}
                    aria-expanded={openSubmenu === item.id}
                  >
                    <div className="d-flex align-items-center">
                      <i className={`${item.icon} icon-placeholder me-2`} aria-hidden="true" />
                      <span className="sidebar-label">{item.name}</span>
                    </div>

                    <i
                      className={`la la-angle-${openSubmenu === item.id ? "up" : "down"} chev`}
                      aria-hidden="true"
                    />
                  </div>

                  {openSubmenu === item.id && (
                    <div
                      className="submenu-list"
                      style={{
                        paddingLeft: "45px",
                        marginTop: "5px",
                        animation: "slideDown 0.3s ease-out",
                      }}
                    >
                      {item.submenu.map((subItem, idx) => (
                        <Link
                          key={idx}
                          to={subItem.path}
                          className={`submenu-item d-block py-2 ${
                            pathname === subItem.path ? "-is-active" : ""
                          }`}
                          style={{
                            fontSize: "14px",
                            color: pathname === subItem.path ? "#ffffff" : "#6b7177",
                          }}
                        >
                          {subItem.name}
                        </Link>
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <Link
                  to={item.path}
                  className={`d-flex align-items-center justify-content-between px-3 py-2 ${
                    pathname === item.path ? "-is-active" : ""
                  }`}
                >
                  <div className="d-flex align-items-center">
                    <i className={`${item.icon} icon-placeholder me-2`} aria-hidden="true" />
                    <span className="sidebar-label">{item.name}</span>
                  </div>

                  <i className="chev-placeholder" aria-hidden="true" />
                </Link>
              )}
            </div>
          ))}
        </div>
      </div>

      <style>{`
        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        /* Ensure icon area has fixed width so text doesn't jump */
        .icon-placeholder {
          display: inline-block;
          width: 22px;
          text-align: center;
          font-size: 18px;
        }

        .chev-placeholder {
          width: 14px;
          display: inline-block;
        }

        .chev {
          font-size: 14px;
          opacity: 0.8;
        }

        /* Match your markup classnames */
        .dashboard_sidebar_list {}
        .sidebar_list_item {}

        .submenu-item {
          transition: all 0.2s ease;
        }

        .submenu-item:hover {
          color: #fff !important;
          padding-left: 5px;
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
