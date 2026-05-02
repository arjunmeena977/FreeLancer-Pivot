import { useEffect, useMemo, useState } from "react";
import { API } from "@/Common/ServerAPI";
import AdminDashboardLayout from "../../../../components/dashboard/AdminDashboardLayout";

function formatTime(value) {
  if (!value) return "N/A";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "N/A";
  return date.toLocaleString();
}

function displayStatus(status) {
  return String(status || "").replace(/_/g, " ").replace(/\b\w/g, (char) => char.toUpperCase());
}

export default function SupportMessages() {
  const [conversations, setConversations] = useState([]);
  const [selectedTicketId, setSelectedTicketId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState("");
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [apiError, setApiError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const loadConversations = async () => {
      try {
        const accessToken = localStorage.getItem("access_token");
        if (!accessToken) {
          setApiError("Please login to load support messages.");
          return;
        }

        const response = await fetch(`${API.BaseUrl}/admin/support/messages/conversations`, {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        });

        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.error || data.message || "Failed to load conversations");
        }

        if (isMounted) {
          const rows = Array.isArray(data.conversations) ? data.conversations : [];
          setConversations(rows);
          if (rows.length > 0) {
            setSelectedTicketId(rows[0].id);
          }
        }
      } catch (error) {
        if (isMounted) {
          setApiError(error.message || "Failed to load conversations.");
        }
      }
    };

    loadConversations();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    let isMounted = true;

    const loadMessages = async () => {
      if (!selectedTicketId) {
        setMessages([]);
        return;
      }

      try {
        setIsLoadingMessages(true);
        const accessToken = localStorage.getItem("access_token");
        if (!accessToken) {
          setApiError("Please login to load conversation messages.");
          return;
        }

        const response = await fetch(`${API.BaseUrl}/admin/support/messages/${selectedTicketId}`, {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        });

        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.error || data.message || "Failed to load messages");
        }

        if (isMounted) {
          setMessages(Array.isArray(data.messages) ? data.messages : []);
        }
      } catch (error) {
        if (isMounted) {
          setApiError(error.message || "Failed to load messages.");
        }
      } finally {
        if (isMounted) {
          setIsLoadingMessages(false);
        }
      }
    };

    loadMessages();

    return () => {
      isMounted = false;
    };
  }, [selectedTicketId]);

  const selectedConversation = useMemo(
    () => conversations.find((item) => item.id === selectedTicketId) || null,
    [conversations, selectedTicketId]
  );

  const sendMessage = async () => {
    const text = draft.trim();
    if (!text || !selectedTicketId) {
      return;
    }

    try {
      setIsSending(true);
      const accessToken = localStorage.getItem("access_token");
      if (!accessToken) {
        throw new Error("Please login to continue.");
      }

      const response = await fetch(`${API.BaseUrl}/admin/support/messages/${selectedTicketId}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({ message: text }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || data.message || "Failed to send message.");
      }

      const newMessage = data.message;
      setMessages((prev) => [...prev, newMessage]);
      setConversations((prev) =>
        prev.map((item) =>
          item.id === selectedTicketId
            ? {
                ...item,
                message: text,
                time: new Date().toISOString(),
              }
            : item
        )
      );
      setDraft("");
    } catch (error) {
      setApiError(error.message || "Failed to send message.");
    } finally {
      setIsSending(false);
    }
  };

  return (
    <AdminDashboardLayout adminRole="support_admin">
      <div className="dashboard__content">
        <div className="row pb30">
          <div className="col-lg-12">
            <div className="modern-card p30">
              <h2 className="mb-1">Messages</h2>
              <p className="text-muted">View and respond to user messages</p>
            </div>
          </div>
        </div>

        <div className="row">
          <div className="col-xl-4">
            <div className="modern-card p20 message-list">
              <h5 className="mb20">Conversations</h5>

              {apiError && <div className="text-danger mb10">{apiError}</div>}
              {conversations.length === 0 ? (
                <p className="text-muted">No conversations found.</p>
              ) : (
                conversations.map((chat) => (
                  <button
                    key={chat.id}
                    type="button"
                    className={`message-user ${selectedTicketId === chat.id ? "active" : ""}`}
                    onClick={() => setSelectedTicketId(chat.id)}
                    style={{ width: "100%", border: "none", background: "transparent" }}
                  >
                    <div className="avatar">{String(chat.name || "U").charAt(0).toUpperCase()}</div>
                    <div className="flex-grow-1 text-start">
                      <div className="d-flex justify-content-between">
                        <strong>{chat.name || "Unknown"}</strong>
                        <small className="text-muted">{formatTime(chat.time)}</small>
                      </div>
                      <p className="mb-0 text-muted text-truncate">{chat.message || "No messages yet"}</p>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>

          <div className="col-xl-8">
            <div className="modern-card p20 d-flex flex-column chat-window">
              <div className="chat-header mb20 d-flex justify-content-between align-items-center">
                <strong>{selectedConversation?.name || "Select a conversation"}</strong>
                {selectedConversation && (
                  <span className="badge bg-secondary">{displayStatus(selectedConversation.status)}</span>
                )}
              </div>

              <div className="chat-body flex-grow-1" style={{ maxHeight: 400, overflowY: "auto" }}>
                {!selectedTicketId ? (
                  <p className="text-muted">Select a conversation to view messages.</p>
                ) : isLoadingMessages ? (
                  <p className="text-muted">Loading messages...</p>
                ) : messages.length === 0 ? (
                  <p className="text-muted">No messages in this conversation.</p>
                ) : (
                  messages.map((item) => (
                    <div key={item.id} className={`chat-message ${item.isAdmin ? "admin" : "user"}`}>
                      <p>{item.text}</p>
                      <span>{formatTime(item.createdAt)}</span>
                    </div>
                  ))
                )}
              </div>

              <div className="chat-input mt20">
                <input
                  type="text"
                  className="form-control"
                  placeholder="Type your reply..."
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      sendMessage();
                    }
                  }}
                  disabled={!selectedTicketId || isSending}
                />
                <button
                  className="btn btn-primary text-white mt10"
                  type="button"
                  onClick={sendMessage}
                  disabled={!selectedTicketId || isSending || !draft.trim()}
                >
                  {isSending ? "Sending..." : "Send"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AdminDashboardLayout>
  );
}
