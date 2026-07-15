import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import toggleStore from "@/store/toggleStore";
import { API } from "@/Common/ServerAPI";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { useCurrency } from "@/context/CurrencyContext";
import {
  getWallet,
  getNotifications as getFreelancerNotifications,
  getUnreadNotificationCount as getFreelancerUnreadCount,
  markNotificationAsRead as markFreelancerNotificationAsRead,
} from "@/services/freelancerApi";
import {
  getNotifications as getClientNotifications,
  getUnreadNotificationCount as getClientUnreadCount,
  markNotificationAsRead as markClientNotificationAsRead,
} from "@/services/clientApi";
import { getConversations } from "@/services/messageApi";
import socketService from "@/services/socketService";
import "./DashboardHeaderDropdowns.css";

export default function DashboardHeader() {
  const toggle = toggleStore((state) => state.dashboardSlidebarToggleHandler);
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { currency, symbol, format, setCurrency } = useCurrency();

  const [walletBalance, setWalletBalance] = useState(null);
  const [walletCurrency, setWalletCurrency] = useState("USD");
  const [walletLoading, setWalletLoading] = useState(false);

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loadingNotifications, setLoadingNotifications] = useState(false);

  const [messageConversations, setMessageConversations] = useState([]);
  const [loadingMessageConversations, setLoadingMessageConversations] = useState(false);

  const [liveAlerts, setLiveAlerts] = useState([]);

  const seenNotificationIdsRef = useRef(new Set());
  const initializedNotificationsRef = useRef(false);
  const messageConversationsRef = useRef([]);

  const showWalletBalance = user?.user_type === "freelancer";
  const isClient = user?.user_type === "client";
  const currentUserId = useMemo(
    () => String(user?.id || user?.user_id || localStorage.getItem("user_id") || ""),
    [user?.id, user?.user_id]
  );

  const buildMessagesPath = (conversationId) => {
    if (!conversationId) return "/messages-chat";
    return `/messages-chat?conversationId=${conversationId}`;
  };

  const resolveNotificationPath = (notif) => {
    const type = String(notif?.type || "").toLowerCase();
    const refType = String(notif?.reference_type || "").toLowerCase();
    const refId = notif?.reference_id;

    if (type.includes("message")) {
      if (refType === "conversation" && refId) {
        return buildMessagesPath(refId);
      }
      return "/messages-chat";
    }
    if (type.includes("bid") || type.includes("project_awarded")) return "/my-projects";
    if (type.includes("payment") || type.includes("milestone")) return "/invoices";
    if (type.includes("project_alert") || refType === "project") return "/project-list";
    if (refType === "milestone" && refId) return "/my-projects";

    return "/notifications";
  };

  const getNotificationIconClass = (notif) => {
    const type = String(notif?.type || "").toLowerCase();
    if (type.includes("message")) return "flaticon-mail";
    if (type.includes("bid") || type.includes("project_awarded")) return "flaticon-briefcase";
    if (type.includes("payment") || type.includes("milestone")) return "flaticon-wallet";
    if (type.includes("project_alert")) return "flaticon-loupe";
    return "flaticon-notification";
  };

  const getNotificationTitle = (notif) => {
    if (notif?.title) return notif.title;
    const type = String(notif?.type || "").toLowerCase();
    if (type.includes("project_alert")) return "New project matching your skills posted.";
    if (type.includes("message")) return "You received a message.";
    if (type.includes("bid") || type.includes("project_awarded")) return "Your bid has been accepted.";
    if (type.includes("milestone") || type.includes("payment")) return "Milestone payment released.";
    return "New update";
  };

  const getNotificationMessage = (notif) => {
    if (notif?.message) return notif.message;
    const type = String(notif?.type || "").toLowerCase();
    if (type.includes("project_alert")) return "New project matching your skills posted.";
    if (type.includes("message")) return "You received a new chat message.";
    if (type.includes("bid") || type.includes("project_awarded")) return "Your bid has been accepted.";
    if (type.includes("milestone") || type.includes("payment")) return "Milestone payment released.";
    return "You have a new notification.";
  };

  const playNotificationSound = () => {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;

      const ctx = new AudioCtx();
      const oscillator = ctx.createOscillator();
      const gain = ctx.createGain();

      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(880, ctx.currentTime);
      gain.gain.setValueAtTime(0.0001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.08, ctx.currentTime + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.25);

      oscillator.connect(gain);
      gain.connect(ctx.destination);
      oscillator.start(ctx.currentTime);
      oscillator.stop(ctx.currentTime + 0.26);
    } catch (error) {
      console.warn("Notification sound unavailable:", error?.message || error);
    }
  };

  const pushLiveAlert = (alert) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const nextAlert = {
      id,
      title: alert?.title || "Notification",
      message: alert?.message || "You have a new update.",
      url: alert?.url || "/notifications",
      notification_id: alert?.notification_id || null,
    };

    setLiveAlerts((prev) => [nextAlert, ...prev].slice(0, 4));
    playNotificationSound();

    window.setTimeout(() => {
      setLiveAlerts((prev) => prev.filter((x) => x.id !== id));
    }, 6000);
  };

  const formatRelativeTime = (timestamp) => {
    if (!timestamp) return "";
    const date = new Date(timestamp);
    if (Number.isNaN(date.getTime())) return "";

    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const minute = 60 * 1000;
    const hour = 60 * minute;
    const day = 24 * hour;

    if (diffMs < hour) {
      const mins = Math.max(1, Math.floor(diffMs / minute));
      return `${mins}m ago`;
    }
    if (diffMs < day) {
      const hrs = Math.floor(diffMs / hour);
      return `${hrs}h ago`;
    }
    if (diffMs < 2 * day) {
      return "Yesterday";
    }
    return date.toLocaleDateString();
  };

  const getConversationAvatar = (name) => {
    const safeName = encodeURIComponent(name || "User");
    return `https://ui-avatars.com/api/?name=${safeName}&size=48&background=1d78d3&color=fff&bold=true`;
  };

  const fetchMessageConversations = useCallback(
    async ({ silent = false } = {}) => {
      if (!currentUserId) return;
      if (!silent) setLoadingMessageConversations(true);

      try {
        const response = await getConversations();
        const list = Array.isArray(response)
          ? response
          : Array.isArray(response?.data)
            ? response.data
            : [];
        setMessageConversations(list);
      } catch (error) {
        if (!silent) {
          console.error("Error fetching message conversations:", error);
          setMessageConversations([]);
        }
      } finally {
        if (!silent) setLoadingMessageConversations(false);
      }
    },
    [currentUserId]
  );

  useEffect(() => {
    messageConversationsRef.current = messageConversations;
  }, [messageConversations]);

  const unreadMessageCount = useMemo(() => {
    return messageConversations.reduce((sum, conversation) => {
      const count = Number(conversation?.unread_count || 0);
      return sum + (Number.isNaN(count) ? 0 : count);
    }, 0);
  }, [messageConversations]);

  const messageDropdownItems = useMemo(() => {
    return messageConversations.slice(0, 8).map((conversation) => {
      const name = conversation?.other_user_name || "User";
      return {
        conversationId: conversation?.conversation_id,
        name,
        avatar: getConversationAvatar(name),
        preview: conversation?.last_message || "No messages yet",
        unreadCount: Number(conversation?.unread_count || 0) || 0,
        time: formatRelativeTime(
          conversation?.last_message_at || conversation?.updated_at || conversation?.created_at
        ),
      };
    });
  }, [messageConversations]);

  useEffect(() => {
    if (!currentUserId) return;

    fetchMessageConversations();
    const interval = setInterval(() => {
      fetchMessageConversations({ silent: true });
    }, 15000);

    return () => clearInterval(interval);
  }, [currentUserId, fetchMessageConversations]);

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        setLoadingNotifications(true);

        const getNotifications = isClient ? getClientNotifications : getFreelancerNotifications;
        const getUnreadCount = isClient ? getClientUnreadCount : getFreelancerUnreadCount;

        const [notifData, countData] = await Promise.all([getNotifications(10, 0), getUnreadCount()]);

        const list = Array.isArray(notifData)
          ? notifData
          : Array.isArray(notifData?.notifications)
            ? notifData.notifications
            : Array.isArray(notifData?.data)
              ? notifData.data
              : [];

        if (!initializedNotificationsRef.current) {
          list.forEach((n) => {
            if (n?.notification_id) {
              seenNotificationIdsRef.current.add(n.notification_id);
            }
          });
          initializedNotificationsRef.current = true;
        } else {
          const newItems = list.filter(
            (n) => n?.notification_id && !seenNotificationIdsRef.current.has(n.notification_id)
          );

          newItems.forEach((item) => {
            seenNotificationIdsRef.current.add(item.notification_id);
            const isMessageNotification = String(item?.type || "").toLowerCase().includes("message");
            if (isMessageNotification) return;

            pushLiveAlert({
              title: getNotificationTitle(item),
              message: getNotificationMessage(item),
              url: resolveNotificationPath(item),
              notification_id: item.notification_id,
            });
          });
        }

        setNotifications(list);
        setUnreadCount(countData?.count || 0);
      } catch (error) {
        console.error("Error fetching notifications:", error);
        setNotifications([]);
        setUnreadCount(0);
      } finally {
        setLoadingNotifications(false);
      }
    };

    if (currentUserId) {
      fetchNotifications();
      const interval = setInterval(() => {
        fetchNotifications();
      }, 10000);
      return () => clearInterval(interval);
    }

    return undefined;
  }, [currentUserId, isClient]);

  const handleNotificationClick = async (notif) => {
    try {
      if (!notif?.is_read && notif?.notification_id) {
        const markAsRead = isClient ? markClientNotificationAsRead : markFreelancerNotificationAsRead;
        await markAsRead(notif.notification_id);
        setNotifications((prev) =>
          prev.map((n) => (n.notification_id === notif.notification_id ? { ...n, is_read: true } : n))
        );
        setUnreadCount((prev) => Math.max(0, prev - 1));
      }

      navigate(resolveNotificationPath(notif));
    } catch (error) {
      console.error("Error marking notification as read:", error);
    }
  };

  const handleLiveAlertClick = async (alertItem) => {
    try {
      if (alertItem?.notification_id) {
        const markAsRead = isClient ? markClientNotificationAsRead : markFreelancerNotificationAsRead;
        await markAsRead(alertItem.notification_id);
        setNotifications((prev) =>
          prev.map((n) =>
            n.notification_id === alertItem.notification_id ? { ...n, is_read: true } : n
          )
        );
        setUnreadCount((prev) => Math.max(0, prev - 1));
      }
    } catch (error) {
      console.error("Error handling live alert click:", error);
    } finally {
      setLiveAlerts((prev) => prev.filter((x) => x.id !== alertItem.id));
      navigate(alertItem?.url || "/notifications");
    }
  };

  const likes = [
    { id: 1, project: "Website Redesign", client: "Tech Corp", time: "2 hours ago" },
    { id: 2, project: "Mobile App Development", client: "StartupXYZ", time: "1 day ago" },
    { id: 3, project: "Logo Design", client: "Brand Agency", time: "2 days ago" },
  ];

  const formattedWalletBalance = useMemo(() => {
    if (walletLoading) return "Loading...";
    if (walletBalance === null || walletBalance === undefined || Number.isNaN(Number(walletBalance))) {
      return "--";
    }
    return format(walletBalance);
  }, [walletBalance, walletLoading, format]);

  useEffect(() => {
    let isMounted = true;

    const loadWallet = async () => {
      if (!showWalletBalance) {
        if (isMounted) {
          setWalletBalance(null);
          setWalletCurrency("USD");
          setWalletLoading(false);
        }
        return;
      }

      setWalletLoading(true);
      try {
        const data = await getWallet();
        if (isMounted) {
          setWalletBalance(data?.available_balance ?? data?.availableBalance ?? 0);
          setWalletCurrency(data?.currency || "USD");
        }
      } catch (error) {
        if (isMounted) {
          setWalletBalance(null);
          setWalletCurrency("USD");
        }
        console.error("Failed to load wallet balance:", error);
      } finally {
        if (isMounted) {
          setWalletLoading(false);
        }
      }
    };

    loadWallet();

    return () => {
      isMounted = false;
    };
  }, [showWalletBalance]);

  useEffect(() => {
    if (!showWalletBalance) return;

    const onWalletUpdated = async () => {
      try {
        const data = await getWallet();
        setWalletBalance(data?.available_balance ?? data?.availableBalance ?? 0);
        setWalletCurrency(data?.currency || "USD");
      } catch {
        // Keep existing value until next refresh.
      }
    };

    window.addEventListener("wallet:updated", onWalletUpdated);
    return () => window.removeEventListener("wallet:updated", onWalletUpdated);
  }, [showWalletBalance]);

  useEffect(() => {
    if (!currentUserId) return;

    const socket = socketService.connect();
    if (!socket) return;

    const onRealtimeNotification = (notif) => {
      if (!notif) return;

      if (notif.notification_id) {
        seenNotificationIdsRef.current.add(notif.notification_id);
      }

      setNotifications((prev) => {
        if (notif.notification_id && prev.some((n) => n.notification_id === notif.notification_id)) {
          return prev;
        }
        return [notif, ...prev].slice(0, 10);
      });

      setUnreadCount((prev) => prev + 1);

      const isMessageNotification = String(notif?.type || "").toLowerCase().includes("message");
      if (!isMessageNotification) {
        pushLiveAlert({
          title: getNotificationTitle(notif),
          message: getNotificationMessage(notif),
          url: resolveNotificationPath(notif),
          notification_id: notif.notification_id,
        });
      }
    };

    const onMessage = (payload) => {
      fetchMessageConversations({ silent: true });

      const senderId = String(payload?.message?.sender_id || "");
      if (senderId && senderId === currentUserId) {
        return;
      }

      const conversationId = payload?.conversationId || payload?.message?.conversation_id;
      const conversation = messageConversationsRef.current.find(
        (item) => item?.conversation_id === conversationId
      );

      const senderName = payload?.message?.sender_name || conversation?.other_user_name || "New Message";
      const text =
        payload?.message?.message_text ||
        payload?.message?.message ||
        payload?.message?.content ||
        "You have a new message.";

      pushLiveAlert({
        title: senderName,
        message: text,
        url: buildMessagesPath(conversationId),
      });
    };

    const onConversationUpdated = () => {
      fetchMessageConversations({ silent: true });
    };

    socketService.onNotification(onRealtimeNotification);
    socketService.onNewMessage(onMessage);
    socketService.onConversationUpdate(onConversationUpdated);

    return () => {
      socketService.off("notification:new");
      socketService.off("message:new");
      socketService.off("conversation:update");
    };
  }, [currentUserId, fetchMessageConversations]);

  return (
    <header className="header-nav nav-innerpage-style menu-home4 dashboard_header main-menu">
      <nav className="posr header-top-row">
        <div className="container-fluid pr30 pr15-xs pl30 posr menu_bdrt1">
          <div className="row align-items-center justify-content-between">
            <div className="col-12">
              <div className="text-center text-lg-start d-flex align-items-center justify-content-between header_main_row">
                <div className="d-flex align-items-center header_left_main">
                  <div className="dashboard_header_logo position-relative me-2 me-xl-5">
                    <Link to="/" className="logo">
                      <img
                        src="/images/freelancepivot-logo.png"
                        alt="Freeio Logo"
                        style={{ height: "45px", width: "auto", opacity: 0.8 }}
                      />
                    </Link>
                  </div>

                  <div className="fz20 ml90">
                    <button
                      type="button"
                      onClick={toggle}
                      className="dashboard_sidebar_toggle_icon vam bg-transparent border-0"
                    >
                      <img src="/images/dashboard-navicon.svg" alt="navicon" />
                    </button>
                  </div>

                  <a
                    className="login-info d-block d-xl-none ml40 vam"
                    data-bs-toggle="modal"
                    href="#exampleModalToggle"
                  >
                    <span className="flaticon-loupe" />
                  </a>

                  <div className="header_search_wrap d-none d-lg-block">
                    <div className="search_area dashboard-style">
                      <input
                        type="text"
                        className="form-control border-0"
                        placeholder="What service are you looking for today?"
                      />
                      <label>
                        <span className="flaticon-loupe" />
                      </label>
                    </div>
                  </div>
                </div>

                <div className="header_right_widgets">
                  <ul className="dashboard_dd_menu_list d-flex align-items-center justify-content-center justify-content-lg-end mb-0">
                    {showWalletBalance && (
                      <li className="d-none d-sm-block dropdown">
                        <a className="text-center icon-hover wallet-icon-wrapper" href="#">
                          <span className="flaticon-wallet text-thm2 fz18" />
                          <span className="wallet-balance-text">{formattedWalletBalance}</span>
                        </a>
                        <div className="dropdown-menu dropdown-menu-end">
                          <div className="dropdown-header-custom">
                            <h6 className="mb-0">Wallet</h6>
                          </div>
                          <div className="dropdown-body-custom">
                            <div className="wallet-info-item">
                              <span className="label">Available Balance</span>
                              <span className="value">{formattedWalletBalance}</span>
                            </div>
                            <div className="wallet-info-item">
                              <span className="label">Pending Clearance</span>
                              <span className="value">{format(0)}</span>
                            </div>
                            <div className="wallet-info-item">
                              <span className="label">Total Earnings</span>
                              <span className="value">{formattedWalletBalance}</span>
                            </div>
                          </div>
                          <div className="dropdown-footer-custom">
                            <Link to="/freelancer/wallet" className="btn-view-all">
                              View Wallet <i className="flaticon-right-arrow ms-2" />
                            </Link>
                          </div>
                        </div>
                      </li>
                    )}

                    <li className="d-none d-sm-block dropdown">
                      <a className="text-center text-thm2 fz18 icon-hover" href="#">
                        <span className="flaticon-notification position-relative">
                          {unreadCount > 0 && <span className="notification-badge">{unreadCount}</span>}
                        </span>
                      </a>
                      <div className="dropdown-menu dropdown-menu-end">
                        <div className="dropdown-header-custom">
                          <h6 className="mb-0">Notifications</h6>
                          <span className="badge bg-primary">{unreadCount} New</span>
                        </div>
                        <div className="notification-type-strip">
                          <span>Project Alerts</span>
                          <span>Bid Updates</span>
                          <span>Messages</span>
                          <span>Payment Updates</span>
                          <span>Project Awards</span>
                          <span>Milestone Releases</span>
                        </div>
                        <div className="dropdown-body-custom notification-list">
                          {loadingNotifications ? (
                            <div className="text-center py-3">
                              <div className="spinner-border spinner-border-sm text-primary" role="status">
                                <span className="visually-hidden">Loading...</span>
                              </div>
                            </div>
                          ) : notifications.length === 0 ? (
                            <div className="text-center py-3 text-muted">
                              <i className="flaticon-notification mb-2" style={{ fontSize: "24px" }}></i>
                              <p className="mb-0">No notifications</p>
                            </div>
                          ) : (
                            notifications.map((notif) => (
                              <div
                                key={notif.notification_id}
                                className={`notification-item ${!notif.is_read ? "unread" : ""}`}
                                onClick={() => handleNotificationClick(notif)}
                                style={{ cursor: "pointer" }}
                              >
                                <div className="notification-icon">
                                  <i className={getNotificationIconClass(notif)} />
                                </div>
                                <div className="notification-content">
                                  <h6>{getNotificationTitle(notif)}</h6>
                                  <p>{getNotificationMessage(notif)}</p>
                                  <span className="time">
                                    {notif?.created_at ? new Date(notif.created_at).toLocaleString() : "Just now"}
                                  </span>
                                </div>
                              </div>
                            ))
                          )}
                        </div>
                        <div className="dropdown-footer-custom">
                          <Link to="/notifications" className="btn-view-all">
                            View All Notifications <i className="flaticon-right-arrow ms-2" />
                          </Link>
                        </div>
                      </div>
                    </li>

                    <li className="d-none d-sm-block dropdown">
                      <a className="text-center text-thm2 fz18 icon-hover" href="#">
                        <span className="flaticon-mail position-relative">
                          {unreadMessageCount > 0 && (
                            <span className="notification-badge">{unreadMessageCount}</span>
                          )}
                        </span>
                      </a>
                      <div className="dropdown-menu dropdown-menu-end">
                        <div className="dropdown-header-custom">
                          <h6 className="mb-0">Messages</h6>
                          <span className="badge bg-success">{unreadMessageCount} New</span>
                        </div>
                        <div className="dropdown-body-custom message-list">
                          {loadingMessageConversations ? (
                            <div className="text-center py-3">
                              <div className="spinner-border spinner-border-sm text-primary" role="status">
                                <span className="visually-hidden">Loading...</span>
                              </div>
                            </div>
                          ) : messageDropdownItems.length === 0 ? (
                            <div className="text-center py-3 text-muted">
                              <i className="flaticon-mail mb-2" style={{ fontSize: "24px" }}></i>
                              <p className="mb-0">No messages yet</p>
                            </div>
                          ) : (
                            messageDropdownItems.map((item) => (
                              <Link
                                to={buildMessagesPath(item.conversationId)}
                                key={item.conversationId}
                                className="message-item"
                              >
                                <img src={item.avatar} alt={item.name} className="avatar" />
                                <div className="message-content">
                                  <div className="d-flex justify-content-between align-items-center">
                                    <h6 className="mb-0">{item.name}</h6>
                                    {item.unreadCount > 0 && (
                                      <span className="badge bg-primary">{item.unreadCount}</span>
                                    )}
                                  </div>
                                  <p>{item.preview}</p>
                                  <span className="time">{item.time || "Just now"}</span>
                                </div>
                              </Link>
                            ))
                          )}
                        </div>
                        <div className="dropdown-footer-custom">
                          <Link to="/messages-chat" className="btn-view-all">
                            View All Messages <i className="flaticon-right-arrow ms-2" />
                          </Link>
                        </div>
                      </div>
                    </li>

                    <li className="d-none d-sm-block dropdown">
                      <a className="text-center text-thm2 fz18 icon-hover" href="#">
                        <span className="flaticon-like position-relative">
                          {likes.length > 0 && <span className="notification-badge">{likes.length}</span>}
                        </span>
                      </a>
                      <div className="dropdown-menu dropdown-menu-end">
                        <div className="dropdown-header-custom">
                          <h6 className="mb-0">Likes</h6>
                        </div>
                        <div className="dropdown-body-custom like-list">
                          {likes.map((like) => (
                            <div key={like.id} className="like-item">
                              <div className="like-icon">
                                <i className="flaticon-like" />
                              </div>
                              <div className="like-content">
                                <h6>{like.project}</h6>
                                <p>Liked by {like.client}</p>
                                <span className="time">{like.time}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                        <div className="dropdown-footer-custom">
                          <Link to="/favorites" className="btn-view-all">
                            View All Likes <i className="flaticon-right-arrow ms-2" />
                          </Link>
                        </div>
                      </div>
                    </li>

                    {/* Currency Selector */}
                    <li className="d-none d-sm-block dropdown me-2">
                      <a
                        className="text-center icon-hover d-flex align-items-center justify-content-center bg-transparent border-0"
                        style={{ gap: "6px", cursor: "pointer", textDecoration: "none", height: "40px", padding: "0 12px", borderRadius: "8px" }}
                        data-bs-toggle="dropdown"
                        href="#"
                      >
                        <span className="text-thm2 fz16 fw-semibold">{symbol}</span>
                        <span className="text-thm2 fz14 fw-bold">{currency}</span>
                        <i className="fal fa-angle-down text-thm2 ms-1" style={{ fontSize: "10px" }} />
                      </a>
                      <ul className="dropdown-menu dropdown-menu-end shadow-sm border-0 mt-2" style={{ borderRadius: "12px", minWidth: "140px", padding: "6px 0" }}>
                        <li>
                          <button
                            type="button"
                            className={`dropdown-item d-flex align-items-center py-2 px-3 ${currency === "USD" ? "active bg-success text-white" : ""}`}
                            style={{ gap: "10px", cursor: "pointer", border: "none", background: "none", width: "100%", textAlign: "left" }}
                            onClick={() => setCurrency("USD")}
                          >
                            <span className="fw-bold" style={{ width: "20px" }}>$</span>
                            <span className="fz14">USD ($)</span>
                          </button>
                        </li>
                        <li>
                          <button
                            type="button"
                            className={`dropdown-item d-flex align-items-center py-2 px-3 ${currency === "INR" ? "active bg-success text-white" : ""}`}
                            style={{ gap: "10px", cursor: "pointer", border: "none", background: "none", width: "100%", textAlign: "left" }}
                            onClick={() => setCurrency("INR")}
                          >
                            <span className="fw-bold" style={{ width: "20px" }}>₹</span>
                            <span className="fz14">INR (₹)</span>
                          </button>
                        </li>
                      </ul>
                    </li>

                    <li className="user_setting">
                      <div className="dropdown">
                        <a className="btn" data-bs-toggle="dropdown" href="#">
                          <img
                            src={
                              user?.profile_picture
                                ? user.profile_picture.startsWith("http")
                                  ? user.profile_picture
                                  : `${API.BaseUrl.replace("/api", "")}${user.profile_picture}`
                                : "https://ui-avatars.com/api/?name=Freeio&size=32&background=1d78d3&color=fff&bold=true"
                            }
                            alt="user"
                            style={{ width: "32px", height: "32px", borderRadius: "50%", objectFit: "cover" }}
                          />
                        </a>
                        <div className="dropdown-menu dropdown-menu-end">
                          <div className="user_set_header">
                            <img
                              className="float-start"
                              src={
                                user?.profile_picture
                                  ? user.profile_picture.startsWith("http")
                                    ? user.profile_picture
                                    : `${API.BaseUrl.replace("/api", "")}${user.profile_picture}`
                                  : "https://ui-avatars.com/api/?name=Freeio&size=40&background=1d78d3&color=fff&bold=true"
                              }
                              alt="avatar"
                              style={{ width: "40px", height: "40px", borderRadius: "50%", objectFit: "cover" }}
                            />
                            <p>
                              {user?.first_name ? user.first_name : "User"} <br />
                              <span className="address">{user?.user_email}</span>
                            </p>
                          </div>
                          <div className="user_setting_content">
                            <Link className="dropdown-item" to="/my-profile">
                              <i className="flaticon-user mr10" /> My Profile
                            </Link>
                            <a
                              className="dropdown-item"
                              onClick={(e) => {
                                e.preventDefault();
                                logout();
                              }}
                            >
                              <i className="flaticon-logout mr10" /> Logout
                            </a>
                          </div>
                        </div>
                      </div>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </nav>

      {liveAlerts.length > 0 && (
        <div className="header-live-alerts" aria-live="polite" aria-atomic="true">
          {liveAlerts.map((alertItem) => (
            <button
              key={alertItem.id}
              type="button"
              className="header-live-alert"
              onClick={() => handleLiveAlertClick(alertItem)}
            >
              <div className="live-alert-title">{alertItem.title}</div>
              <div className="live-alert-message">{alertItem.message}</div>
              <div className="live-alert-cta">Open update</div>
            </button>
          ))}
        </div>
      )}
    </header>
  );
}
