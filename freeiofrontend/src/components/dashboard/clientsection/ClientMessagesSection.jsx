import { useEffect, useRef, useState } from "react";
import {
  getConversations,
  getMessages,
  markAsRead,
  sendMessage,
} from "@/services/messageApi";
import { useSocket } from "@/context/SocketContext";

/**
 * ClientMessagesSection
 * Client-side secure 1:1 messaging UI with real-time Socket.IO
 */
export default function ClientMessagesSection({ initialConversationId = null }) {
  const [conversations, setConversations] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [sending, setSending] = useState(false);
  const [typingUsers, setTypingUsers] = useState({});

  const messagesEndRef = useRef(null);
  const initialSelectionAppliedRef = useRef(false);
  const typingTimeoutRef = useRef(null);

  const { connected, onNewMessage, onConversationUpdate, onUserTyping, joinConversation, leaveConversation, startTyping, stopTyping } = useSocket();

  const currentUser = (() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "{}");
    } catch {
      return {};
    }
  })();

  const currentUserId =
    localStorage.getItem("user_id") || currentUser.user_id || currentUser.id;

  // Fetch conversations on mount
  useEffect(() => {
    fetchConversations();
    // No polling needed - Socket.IO handles real-time updates
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Setup Socket.IO event listeners
  useEffect(() => {
    if (!connected) return;

    // Listen for new messages
    onNewMessage(({ conversationId, message }) => {
      console.log('📩 New message received:', message);
      
      // Update messages if this is the active conversation
      if (selectedConversation?.conversation_id === conversationId) {
        setMessages(prev => [...prev, message]);
      }
      
      // Refresh conversations to update last message and unread count
      fetchConversations();
    });

    // Listen for conversation updates
    onConversationUpdate((updatedConversation) => {
      console.log('🔄 Conversation updated:', updatedConversation);
      
      setConversations(prev => 
        prev.map(conv => 
          conv.conversation_id === updatedConversation.conversation_id 
            ? updatedConversation 
            : conv
        )
      );
    });

    // Listen for typing indicators
    onUserTyping(({ conversationId, userId, isTyping }) => {
      if (selectedConversation?.conversation_id === conversationId && userId !== currentUserId) {
        setTypingUsers(prev => ({
          ...prev,
          [userId]: isTyping
        }));
      }
    });

    console.log('✅ Socket.IO event listeners registered');

    // Cleanup on unmount
    return () => {
      console.log('🧹 Cleaning up Socket.IO listeners');
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [connected, selectedConversation?.conversation_id]);

  // Fetch messages when conversation is selected and join room
  useEffect(() => {
    if (selectedConversation) {
      fetchMessages(selectedConversation.conversation_id);
      handleMarkAsRead(selectedConversation.conversation_id);
      
      // Join conversation room via Socket.IO
      if (connected) {
        joinConversation(selectedConversation.conversation_id);
        console.log(`🚪 Joined conversation room: ${selectedConversation.conversation_id}`);
      }
    }

    return () => {
      if (selectedConversation && connected) {
        leaveConversation(selectedConversation.conversation_id);
        console.log(`🚪 Left conversation room: ${selectedConversation.conversation_id}`);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedConversation?.conversation_id, connected]);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const fetchConversations = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await getConversations();
      if (!response?.success) return;

      const list = response.data || [];
      setConversations(list);

      // Apply initial selection once (e.g., after creating a conversation)
      if (
        !initialSelectionAppliedRef.current &&
        initialConversationId &&
        list.length > 0
      ) {
        const match = list.find(
          (c) => c.conversation_id === initialConversationId
        );
        if (match) {
          setSelectedConversation(match);
          initialSelectionAppliedRef.current = true;
          return;
        }
      }

      // Default selection
      if (list.length > 0 && !selectedConversation) {
        setSelectedConversation(list[0]);
      }
    } catch (err) {
      console.error("Error fetching conversations:", err);
      console.error("Full error:", err?.response?.data || err?.message);

      if (err?.response?.status === 401) {
        setError("Please login to view messages");
      } else if (err?.response?.data?.message) {
        setError(err.response.data.message);
      } else {
        setError(
          "Failed to load conversations. Please check your connection and try again."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchMessages = async (conversationId) => {
    try {
      const response = await getMessages(conversationId, 50, 0);
      if (response?.success) {
        setMessages(response.data.messages || []);
      }
    } catch (err) {
      console.error("Error fetching messages:", err);
      setError("Failed to load messages");
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedConversation) return;

    try {
      setSending(true);
      setError(null);

      // Stop typing indicator
      const recipientId = selectedConversation.participant_1 === currentUserId 
        ? selectedConversation.participant_2 
        : selectedConversation.participant_1;
      
      if (connected) {
        stopTyping(selectedConversation.conversation_id, recipientId);
      }

      const response = await sendMessage(
        selectedConversation.conversation_id,
        newMessage.trim()
      );

      if (response?.success) {
        // Message will be received via Socket.IO, but add it immediately for better UX
        setMessages((prev) => [...prev, response.data]);
        setNewMessage("");
        // No need to fetchConversations() - Socket.IO will update it
      }
    } catch (err) {
      console.error("Error sending message:", err);
      if (err?.response?.data?.message) {
        setError(err.response.data.message);
      } else {
        setError("Failed to send message. Please try again.");
      }
    } finally {
      setSending(false);
    }
  };

  const handleTyping = (e) => {
    setNewMessage(e.target.value);

    if (!connected || !selectedConversation) return;

    const recipientId = selectedConversation.participant_1 === currentUserId 
      ? selectedConversation.participant_2 
      : selectedConversation.participant_1;

    // Emit typing start
    startTyping(selectedConversation.conversation_id, recipientId);

    // Clear previous timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    // Set timeout to emit typing stop
    typingTimeoutRef.current = setTimeout(() => {
      stopTyping(selectedConversation.conversation_id, recipientId);
    }, 2000);
  };

  const handleMarkAsRead = async (conversationId) => {
    try {
      await markAsRead(conversationId);
      fetchConversations();
    } catch (err) {
      console.error("Error marking as read:", err);
    }
  };

  const formatTime = (timestamp) => {
    if (!timestamp) return "";
    const date = new Date(timestamp);
    const now = new Date();
    const diffInHours = (now - date) / (1000 * 60 * 60);

    if (diffInHours < 1) {
      const minutes = Math.floor((now - date) / (1000 * 60));
      return `${minutes}m ago`;
    }
    if (diffInHours < 24) return `${Math.floor(diffInHours)}h ago`;
    if (diffInHours < 48) return "1d ago";
    return date.toLocaleDateString();
  };

  const formatMessageTime = (timestamp) =>
    new Date(timestamp).toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });

  return (
    <div className="dashboard__content hover-bgc-color">
      <div className="row pb40">
        <div className="col-lg-12">
          <div className="dashboard_title_area">
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <h2>Messages</h2>
                <p className="text">
                  Secure messaging — no personal contact information allowed
                </p>
              </div>
              <div>
                {connected ? (
                  <span className="badge bg-success">
                    <i className="fas fa-circle me-1"></i> Connected
                  </span>
                ) : (
                  <span className="badge bg-warning">
                    <i className="fas fa-circle me-1"></i> Connecting...
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {error && (
        <div className="row mb-3">
          <div className="col-lg-12">
            <div
              className="alert alert-danger alert-dismissible fade show"
              role="alert"
            >
              <strong>⚠️ Error:</strong> {error}
              <button
                type="button"
                className="btn-close"
                onClick={() => setError(null)}
                aria-label="Close"
              ></button>
            </div>
          </div>
        </div>
      )}

      <div className="row">
        {/* Sidebar */}
        <div className="col-lg-4 col-md-5 mb-4">
          <div
            className="card chat-sidebar p-3"
            style={{ height: "600px", overflowY: "auto" }}
          >
            <h5 className="mb-3">Conversations</h5>

            {loading && conversations.length === 0 ? (
              <div className="text-center py-5">
                <div className="spinner-border text-primary" role="status">
                  <span className="visually-hidden">Loading...</span>
                </div>
              </div>
            ) : conversations.length === 0 ? (
              <div className="text-center py-5 text-muted">
                <i className="flaticon-chat fs-1 mb-3 d-block"></i>
                <p>No conversations yet</p>
              </div>
            ) : (
              <ul className="list-unstyled chat-list">
                {conversations.map((conv) => (
                  <li
                    key={conv.conversation_id}
                    className={`chat-item p-3 mb-2 rounded ${
                      selectedConversation?.conversation_id ===
                      conv.conversation_id
                        ? "bg-primary text-white"
                        : "bg-light"
                    }`}
                    onClick={() => {
                      setSelectedConversation(conv);
                      setError(null);
                    }}
                    style={{ cursor: "pointer" }}
                  >
                    <div className="d-flex align-items-start">
                      <div className="flex-grow-1">
                        <div className="d-flex justify-content-between align-items-center mb-1">
                          <strong>{conv.project_title || "Project"}</strong>
                          {conv.unread_count > 0 && (
                            <span className="badge bg-danger rounded-pill">
                              {conv.unread_count}
                            </span>
                          )}
                        </div>
                        <div
                          className={`small mb-1 ${
                            selectedConversation?.conversation_id ===
                            conv.conversation_id
                              ? "text-white-50"
                              : "text-muted"
                          }`}
                        >
                          {conv.other_user_name}
                        </div>
                        <div
                          className={`small text-truncate ${
                            selectedConversation?.conversation_id ===
                            conv.conversation_id
                              ? "text-white-50"
                              : "text-muted"
                          }`}
                        >
                          {conv.last_message || "No messages yet"}
                        </div>
                        <div
                          className={`small mt-1 ${
                            selectedConversation?.conversation_id ===
                            conv.conversation_id
                              ? "text-white-50"
                              : "text-muted"
                          }`}
                        >
                          {formatTime(conv.last_message_at)}
                        </div>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Chat panel */}
        <div className="col-lg-8 col-md-7">
          {selectedConversation ? (
            <div className="card chat-panel">
              <div className="card-header bg-white border-bottom p-3">
                <h5 className="mb-1">
                  {selectedConversation.project_title || "Conversation"}
                </h5>
                <small className="text-muted">
                  With: {selectedConversation.other_user_name}
                </small>
              </div>

              <div
                className="card-body p-3"
                style={{
                  height: "450px",
                  overflowY: "auto",
                  backgroundColor: "#f8f9fa",
                }}
              >
                {messages.length === 0 ? (
                  <div className="text-center py-5 text-muted">
                    <i className="flaticon-chat fs-1 mb-3 d-block"></i>
                    <p>No messages yet. Start the conversation!</p>
                  </div>
                ) : (
                  <>
                    {messages.map((msg) => (
                      <div
                        key={msg.message_id}
                        className={`d-flex mb-3 ${
                          msg.sender_id === currentUserId
                            ? "justify-content-end"
                            : ""
                        }`}
                      >
                        <div
                          className={`message-bubble p-3 rounded ${
                            msg.sender_id === currentUserId
                              ? "bg-primary text-white"
                              : "bg-white border"
                          }`}
                          style={{ maxWidth: "70%" }}
                        >
                          <div className="message-text mb-1">
                            {msg.message_text}
                          </div>
                          <div
                            className={`small ${
                              msg.sender_id === currentUserId
                                ? "text-white-50"
                                : "text-muted"
                            }`}
                          >
                            {formatMessageTime(msg.created_at)}
                            {msg.is_read && msg.sender_id === currentUserId && (
                              <span className="ms-2">✓✓</span>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                    <div ref={messagesEndRef} />
                  </>
                )}
                
                {/* Typing indicator */}
                {Object.values(typingUsers).some(Boolean) && (
                  <div className="d-flex mb-3">
                    <div className="message-bubble p-3 rounded bg-white border" style={{ maxWidth: "70%" }}>
                      <div className="typing-indicator">
                        <span></span>
                        <span></span>
                        <span></span>
                      </div>
                      <style>{`
                        .typing-indicator {
                          display: flex;
                          gap: 4px;
                          align-items: center;
                        }
                        .typing-indicator span {
                          width: 8px;
                          height: 8px;
                          background-color: #cbd5e0;
                          border-radius: 50%;
                          animation: typing 1.4s infinite;
                        }
                        .typing-indicator span:nth-child(2) {
                          animation-delay: 0.2s;
                        }
                        .typing-indicator span:nth-child(3) {
                          animation-delay: 0.4s;
                        }
                        @keyframes typing {
                          0%, 60%, 100% {
                            transform: translateY(0);
                            opacity: 0.5;
                          }
                          30% {
                            transform: translateY(-10px);
                            opacity: 1;
                          }
                        }
                      `}</style>
                    </div>
                  </div>
                )}
              </div>

              <div className="card-footer bg-white border-top p-3">
                {error && (
                  <div className="alert alert-danger p-2 small mb-2 d-flex justify-content-between align-items-center">
                    <span>{error}</span>
                    <button onClick={() => setError(null)} className="btn-close" style={{ fontSize: "10px" }} aria-label="Close"></button>
                  </div>
                )}
                <form onSubmit={handleSendMessage} className="d-flex gap-2">
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Type your message…"
                    value={newMessage}
                    onChange={handleTyping}
                    disabled={sending}
                  />
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={sending || !newMessage.trim()}
                  >
                    {sending ? "Sending…" : "Send"}
                  </button>
                </form>
              </div>
            </div>
          ) : (
            <div className="card p-4 text-center text-muted">
              Select a conversation to start messaging.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
