import { Link, useLocation } from "react-router-dom";
import { useState } from "react";
import {
  superAdminNavigation,
  financeAdminNavigation,
  supportAdminNavigation,
  marketingAdminNavigation,
  contentAdminNavigation,
} from "../../data/adminNavigation";

export default function AdminSidebar({ adminRole }) {
  const { pathname } = useLocation();
  const [openSubmenu, setOpenSubmenu] = useState(null);

  // Select navigation based on admin role
  const getNavigationByRole = () => {
    switch (adminRole) {
      case "super_admin":
        return superAdminNavigation;
      case "finance_admin":
        return financeAdminNavigation;
      case "support_admin":
        return supportAdminNavigation;
      case "marketing_admin":
        return marketingAdminNavigation;
      case "content_admin":
        return contentAdminNavigation;
      default:
        return [];
    }
  };

  const navigation = getNavigationByRole();

  // Get admin title
  const getAdminTitle = () => {
    switch (adminRole) {
      case "super_admin":
        return "Super Admin";
      case "finance_admin":
        return "Finance Admin";
      case "support_admin":
        return "Support Admin";
      case "marketing_admin":
        return "Marketing Admin";
      case "content_admin":
        return "Content Admin";
      default:
        return "Admin";
    }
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

  return (
    <>
      <div className="dashboard__sidebar d-none d-lg-block">
        <div className="dashboard_sidebar_list">
          <p className="fz15 fw400 ff-heading pl30">{getAdminTitle()}</p>

          {navigation.map((item) => (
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

          {/* Logout */}
          <div className="sidebar_list_item mb-1">
            <Link
              to="/login"
              onClick={() => {
                localStorage.removeItem("access_token");
                localStorage.removeItem("user");
              }}
              className="d-flex align-items-center justify-content-between px-3 py-2"
            >
              <div className="d-flex align-items-center">
                <i className="flaticon-logout icon-placeholder me-2" aria-hidden="true" />
                <span className="sidebar-label">Logout</span>
              </div>
              <i className="chev-placeholder" aria-hidden="true" />
            </Link>
          </div>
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

        .submenu-item {
          transition: all 0.2s ease;
        }

        .submenu-item:hover {
          color: #fff !important;
          padding-left: 5px;
        }
      `}</style>
    </>
  );
}
