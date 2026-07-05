import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import FreelancerDashboardLayout from "@/components/dashboard/FreelancerDashboardLayout";
import ClientDashboardLayout from "@/components/dashboard/ClientDashboardLayout";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import * as freelancerApi from "@/services/freelancerApi";
import * as clientApi from "@/services/clientApi";
import { API } from "@/Common/ServerAPI";
import { Bell, Trash2, CheckCircle2, Mail, Briefcase, Wallet, BellRing, ShieldAlert } from "lucide-react";

export default function NotificationsPage() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionLoading, setActionLoading] = useState(null);

  const isClient = user?.user_type === "client";
  const isFreelancer = user?.user_type === "freelancer";

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      setError(null);
      let data;
      if (isClient) {
        data = await clientApi.getNotifications(50, 0);
      } else {
        data = await freelancerApi.getNotifications(50, 0);
      }
      const list = data?.data || data || [];
      setNotifications(list);
    } catch (err) {
      console.error("Failed to fetch notifications:", err);
      setError("Failed to load notifications. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, [user]);

  const handleMarkAsRead = async (id) => {
    setActionLoading(id);
    try {
      if (isClient) {
        await clientApi.markNotificationAsRead(id);
      } else {
        await freelancerApi.markNotificationAsRead(id);
      }
      setNotifications((prev) =>
        prev.map((n) => (n.notification_id === id ? { ...n, is_read: true } : n))
      );
    } catch (err) {
      console.error("Failed to mark notification as read:", err);
    } finally {
      setActionLoading(null);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      if (isClient) {
        await clientApi.markAllNotificationsAsRead();
      } else {
        await freelancerApi.markAllNotificationsAsRead();
      }
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
    } catch (err) {
      console.error("Failed to mark all as read:", err);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this notification?")) return;
    setActionLoading(id);
    try {
      if (isClient) {
        const accessToken = localStorage.getItem("access_token");
        await fetch(`${API.BaseUrl}/client/notifications/${id}`, {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        });
      } else {
        await freelancerApi.deleteNotification(id);
      }
      setNotifications((prev) => prev.filter((n) => n.notification_id !== id));
    } catch (err) {
      console.error("Failed to delete notification:", err);
    } finally {
      setActionLoading(null);
    }
  };

  const getIcon = (type) => {
    const t = String(type || "").toLowerCase();
    if (t.includes("message")) return <Mail size={18} className="text-primary" />;
    if (t.includes("bid") || t.includes("project_awarded")) return <Briefcase size={18} className="text-success" />;
    if (t.includes("payment") || t.includes("milestone")) return <Wallet size={18} className="text-warning" />;
    if (t.includes("security") || t.includes("kyc")) return <ShieldAlert size={18} className="text-danger" />;
    return <BellRing size={18} className="text-muted" />;
  };

  const resolvePath = (notif) => {
    const type = String(notif?.type || "").toLowerCase();
    const refType = String(notif?.reference_type || "").toLowerCase();
    const refId = notif?.reference_id;

    if (type.includes("message")) {
      if (refType === "conversation" && refId) {
        return `/messages-chat?conversationId=${refId}`;
      }
      return "/messages-chat";
    }
    if (type.includes("bid") || type.includes("project_awarded")) return "/my-projects";
    if (type.includes("payment") || type.includes("milestone")) return "/invoices";
    if (type.includes("project_alert") || refType === "project") return "/project-list";
    if (refType === "milestone" && refId) return "/my-projects";

    return "/notifications";
  };

  const content = (
    <div className="container py-5" style={{ minHeight: "80vh" }}>
      {/* Page Header */}
      <div className="d-flex justify-content-between align-items-center mb-5 flex-wrap gap-3">
        <div>
          <h2 className="fw-bold mb-1 text-dark" style={{ letterSpacing: "-0.5px" }}>Notifications</h2>
          <p className="text-muted mb-0">Stay updated on your project updates, bids, messages, and wallet activities</p>
        </div>
        
        {notifications.some(n => !n.is_read) && (
          <button 
            onClick={handleMarkAllAsRead} 
            className="btn btn-outline-primary px-3 py-2 rounded-3 fw-semibold shadow-sm"
          >
            Mark All as Read
          </button>
        )}
      </div>

      {error && (
        <div className="alert alert-danger shadow-sm border-0 rounded-3 p-3 mb-4" role="alert">
          {error}
        </div>
      )}

      {loading ? (
        <div className="d-flex justify-content-center align-items-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      ) : notifications.length === 0 ? (
        <div className="text-center py-5 px-4 bg-white rounded-4 shadow-sm border border-light">
          <div className="d-inline-flex p-4 bg-primary bg-opacity-10 text-primary rounded-circle mb-4">
            <Bell size={40} />
          </div>
          <h4 className="fw-bold text-dark mb-2">All Caught Up!</h4>
          <p className="text-muted mx-auto mb-0" style={{ maxWidth: "420px" }}>
            You have no notifications at this moment. We'll alert you when something happens.
          </p>
        </div>
      ) : (
        <div className="card border-0 shadow-sm rounded-4 overflow-hidden bg-white" style={{ border: "1px solid rgba(0,0,0,0.02)" }}>
          <div className="list-group list-group-flush">
            {notifications.map((notif) => (
              <div 
                key={notif.notification_id} 
                className={`list-group-item p-4 border-light transition-all ${
                  !notif.is_read ? "bg-light bg-opacity-75 border-start border-primary border-4" : ""
                }`}
                style={{ borderLeftWidth: !notif.is_read ? "4px" : "1px" }}
              >
                <div className="d-flex gap-3 align-items-start">
                  <div className="p-2.5 bg-light rounded-circle d-flex align-items-center justify-content-center">
                    {getIcon(notif.type)}
                  </div>
                  
                  <div className="flex-grow-1">
                    <div className="d-flex justify-content-between align-items-start mb-1 flex-wrap gap-2">
                      <h6 className={`mb-0 fw-bold ${!notif.is_read ? "text-dark" : "text-muted"}`}>
                        {notif.title || "New Update"}
                      </h6>
                      <small className="text-muted small">
                        {notif.created_at ? new Date(notif.created_at).toLocaleString() : "Just now"}
                      </small>
                    </div>
                    
                    <p className="text-muted mb-2 small" style={{ lineHeight: "1.5" }}>
                      {notif.message}
                    </p>
                    
                    <div className="d-flex gap-3 align-items-center">
                      <Link to={resolvePath(notif)} className="text-primary fw-bold text-decoration-none small">
                        View Details
                      </Link>
                      
                      {!notif.is_read && (
                        <button 
                          onClick={() => handleMarkAsRead(notif.notification_id)}
                          disabled={actionLoading === notif.notification_id}
                          className="btn btn-link text-success p-0 text-decoration-none small d-flex align-items-center gap-1"
                        >
                          <CheckCircle2 size={13} />
                          <span>Mark Read</span>
                        </button>
                      )}
                      
                      <button 
                        onClick={() => handleDelete(notif.notification_id)}
                        disabled={actionLoading === notif.notification_id}
                        className="btn btn-link text-danger p-0 text-decoration-none small d-flex align-items-center gap-1 ms-auto"
                      >
                        <Trash2 size={13} />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  // Return layout wrapper dynamically based on user type
  if (isClient) {
    return <ClientDashboardLayout>{content}</ClientDashboardLayout>;
  }

  if (isFreelancer) {
    return <FreelancerDashboardLayout>{content}</FreelancerDashboardLayout>;
  }

  return <DashboardLayout>{content}</DashboardLayout>;
}
