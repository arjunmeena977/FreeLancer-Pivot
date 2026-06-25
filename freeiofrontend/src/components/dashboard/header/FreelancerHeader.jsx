import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { getWallet } from "@/services/freelancerApi";
import { API } from "@/Common/ServerAPI";
import "./FreelancerHeader.css";

export default function FreelancerHeader() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [walletBalance, setWalletBalance] = useState("0.00");
  const [walletCurrency, setWalletCurrency] = useState("INR");

  useEffect(() => {
    const fetchWallet = async () => {
      try {
        const data = await getWallet();
        if (data) {
          setWalletBalance(data.available_balance || data.availableBalance || "0.00");
          setWalletCurrency(data.currency || "INR");
        }
      } catch (err) {
        console.error("Failed to fetch wallet", err);
      }
    };
    if (user) {
      fetchWallet();
    }
  }, [user]);

  const navLinks = [
    { label: "Dashboard", path: "/freelancerpages/freelancer-dashboard" },
    { label: "Lists", path: "/freelancerpages/lists" },
    { label: "Tasklists", path: "/freelancerpages/tasklists" },
    { label: "My Projects", path: "/freelancerpages/my-projects" },
    { label: "Services", path: "/freelancerpages/services" },
    { label: "Inbox", path: "/freelancerpages/inbox" },
    { label: "Feedback", path: "/freelancerpages/feedback" },
    { label: "Project Updates", path: "/freelancerpages/project-updates" },
    { label: "Bookmarks", path: "/freelancerpages/bookmarks" },
    { label: "Prototyper", path: "/freelancerpages/prototyper", badge: "NEW" },
  ];

  const profilePic = user?.profile_picture
    ? user.profile_picture.startsWith("http")
      ? user.profile_picture
      : `${API.BaseUrl.replace("/api", "")}${user.profile_picture}`
    : `https://ui-avatars.com/api/?name=${user?.first_name || 'Freelancer'}&size=40&background=1d78d3&color=fff`;

  return (
    <header className="freelancer-header">
      {/* Top Dark Bar */}
      <div className="freelancer-header-top">
        <div className="header-left">
          <button className="icon-button d-md-none me-2" data-bs-toggle="collapse" data-bs-target="#mobileTopNav">
            <i className="flaticon-menu" />
          </button>
          <Link to="/" className="freelancer-logo">
            <span style={{ fontSize: '24px', fontStyle: 'italic', color: '#00a3f5' }}>freelancer</span>
          </Link>
          <div className="top-nav-links d-none d-md-flex">
            <Link to="/freelancerpages/browse-projects">
              <i className="flaticon-loupe" /> Browse
            </Link>
            <Link to="/freelancerpages/my-projects">
              <i className="flaticon-briefcase" /> Manage
            </Link>
            <Link to="/freelancerpages/groups">
              <i className="flaticon-user" /> Groups
            </Link>
          </div>
        </div>

        <div className="header-right">
          <button className="icon-button">
            <i className="flaticon-notification" />
            <span className="icon-badge">21</span>
          </button>
          <button className="icon-button">
            <i className="flaticon-mail" />
            <span className="icon-badge">3</span>
          </button>
          <Link to="/clientpages/post-a-project" className="btn-post-project d-none d-md-inline-block">
            Post a Project
          </Link>
          
          <div className="dropdown">
            <div className="user-profile-toggle" data-bs-toggle="dropdown">
              <img src={profilePic} alt="User Avatar" />
              <div className="user-profile-info d-none d-md-flex">
                <span className="username">@{user?.username || user?.first_name || 'freelancer'}</span>
                <span>{new Intl.NumberFormat("en-IN", { style: "currency", currency: walletCurrency }).format(Number(walletBalance))}</span>
              </div>
            </div>
            
            <div className="dropdown-menu dropdown-menu-end freelancer-dropdown-menu">
              <div className="freelancer-dropdown-header">
                <div className="dropdown-user-details">
                  <img src={profilePic} alt="User Avatar" />
                  <div>
                    <h6 className="mb-0 text-white">{user?.first_name || 'User'} {user?.last_name ? user.last_name.charAt(0) + '.' : ''} <small>@{user?.username || user?.first_name || 'freelancer'}</small></h6>
                    <small>★★★★★ 0.0</small>
                  </div>
                </div>
                <div className="dropdown-balance-row">
                  <span>Balance:</span>
                  <span>{new Intl.NumberFormat("en-IN", { style: "currency", currency: walletCurrency }).format(Number(walletBalance))}</span>
                </div>
              </div>
              
              <ul className="freelancer-dropdown-list">
                <li><Link to="/freelancerpages/wallet"><i className="flaticon-wallet" /> Add funds</Link></li>
                <li><Link to="/freelancerpages/withdrawals"><i className="flaticon-money" /> Withdraw funds</Link></li>
                <li><Link to="/freelancerpages/wallet/transactions"><i className="flaticon-document" /> Transaction history</Link></li>
                <li><Link to="/freelancerpages/analytics"><i className="flaticon-bar-chart" /> Financial dashboard</Link></li>
                <li><Link to="/freelancerpages/payment-sharing"><i className="flaticon-credit-card" /> Payment sharing</Link></li>
                <li><hr /></li>
                <li className="theme-toggle-row">
                  <span><i className="flaticon-sun" /> Theme</span>
                  <div className="theme-switch">
                    <span className="active"><i className="flaticon-sun" /></span>
                    <span><i className="flaticon-moon" /></span>
                    <span><i className="flaticon-computer" /></span>
                  </div>
                </li>
                <li><hr /></li>
                <li><Link to="/freelancerpages/analytics"><i className="flaticon-bar-chart" /> Account analytics</Link></li>
                <li><Link to="/freelancerpages/my-bids"><i className="flaticon-security" /> Bid Insights</Link></li>
                <li><Link to="/freelancerpages/support"><i className="flaticon-headset" /> Support</Link></li>
                <li><Link to="/freelancerpages/settings/account"><i className="flaticon-settings" /> Settings</Link></li>
                <li><a href="#" onClick={(e) => { e.preventDefault(); logout(); }}><i className="flaticon-logout" /> Logout</a></li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Top Navigation Collapse */}
      <div className="collapse d-md-none" id="mobileTopNav">
        <div className="p-3" style={{ backgroundColor: '#0f1522' }}>
          <Link to="/freelancerpages/browse-projects" className="d-block text-white text-decoration-none py-2 border-bottom border-secondary">
            <i className="flaticon-loupe me-2" /> Browse
          </Link>
          <Link to="/freelancerpages/my-projects" className="d-block text-white text-decoration-none py-2 border-bottom border-secondary">
            <i className="flaticon-briefcase me-2" /> Manage
          </Link>
          <Link to="/freelancerpages/groups" className="d-block text-white text-decoration-none py-2 border-bottom border-secondary">
            <i className="flaticon-user me-2" /> Groups
          </Link>
          <Link to="/clientpages/post-a-project" className="d-block text-white text-decoration-none py-2">
            <i className="flaticon-plus me-2" /> Post a Project
          </Link>
        </div>
      </div>

      {/* Bottom Light Nav */}
      <div className="freelancer-header-bottom">
        <div className="bottom-nav-links">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              to={link.path}
              className={location.pathname === link.path ? "active" : ""}
            >
              {link.label}
              {link.badge && <span className="badge-new">{link.badge}</span>}
            </Link>
          ))}
        </div>
      </div>
    </header>
  );
}
