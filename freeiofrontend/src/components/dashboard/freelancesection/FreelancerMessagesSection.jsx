import { useState, useEffect, useRef } from "react";
import { 
  getConversations, 
  getMessages, 
  sendMessage, 
  markAsRead 
} from "@/services/messageApi";
import { useSocket } from "@/context/SocketContext";

export default function FreelancerMessagesSection({ initialConversationId = null }) {
  const [conversations, setConversations] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [sending, setSending] = useState(false);
  const [typingUsers, setTypingUsers] = useState({});
  
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const initialSelectionAppliedRef = useRef(false);
  const currentUser = (() => {
    try {
      return JSON.parse(localStorage.getItem('user') || '{}');
    } catch {
      return {};
    }
  })();

  const currentUserId =
    localStorage.getItem('user_id') || currentUser.user_id || currentUser.id;

  const { connected, onNewMessage, onConversationUpdate, onUserTyping, joinConversation, leaveConversation, startTyping, stopTyping } = useSocket();

  // Fetch conversations on mount
  useEffect(() => {
    fetchConversations();
    // No polling needed - Socket.IO handles real-time updates
  }, []);

  // Setup Socket.IO event listeners
  useEffect(() => {
    if (!connected) return;

    // Listen for new messages
    onNewMessage(({ conversationId, message }) => {
      console.log('📩 New message received:', message);
      
      if (selectedConversation?.conversation_id === conversationId) {
        setMessages(prev => [...prev, message]);
      }
      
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

    return () => {
      console.log('🧹 Cleaning up Socket.IO listeners');
    };
  }, [connected, selectedConversation?.conversation_id]);

  // Fetch messages when conversation is selected and join room
  useEffect(() => {
    if (selectedConversation) {
      fetchMessages(selectedConversation.conversation_id);
      handleMarkAsRead(selectedConversation.conversation_id);
      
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
  }, [selectedConversation?.conversation_id, connected]);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const fetchConversations = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await getConversations();
      if (response.success) {
        const list = response.data || [];
        setConversations(list);

        if (!initialSelectionAppliedRef.current && initialConversationId && list.length > 0) {
          const match = list.find((c) => c.conversation_id === initialConversationId);
          if (match) {
            setSelectedConversation(match);
            initialSelectionAppliedRef.current = true;
            return;
          }
        }

        if (list.length > 0 && !selectedConversation) {
          setSelectedConversation(list[0]);
        }
      }
    } catch (err) {
      console.error('Error fetching conversations:', err);
      console.error('Full error:', err.response?.data || err.message);
      if (err.response?.status === 401) {
        setError('Please login to view messages');
      } else if (err.response?.data?.message) {
        setError(err.response.data.message);
      } else {
        setError('Failed to load conversations. Please check your connection and try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchMessages = async (conversationId) => {
    try {
      const response = await getMessages(conversationId, 50, 0);
      if (response.success) {
        setMessages(response.data.messages);
      }
    } catch (err) {
      console.error('Error fetching messages:', err);
      setError('Failed to load messages');
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    
    if (!newMessage.trim() || !selectedConversation) {
      return;
    }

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

      if (response.success) {
        // Message will be received via Socket.IO, but add it immediately for better UX
        setMessages([...messages, response.data]);
        setNewMessage("");
        // No need to fetchConversations() - Socket.IO will update it
      }
    } catch (err) {
      console.error('Error sending message:', err);
      if (err.response?.data?.message) {
        setError(err.response.data.message);
      } else {
        setError('Failed to send message. Please try again.');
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

    startTyping(selectedConversation.conversation_id, recipientId);

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      stopTyping(selectedConversation.conversation_id, recipientId);
    }, 2000);
  };

  const handleMarkAsRead = async (conversationId) => {
    try {
      await markAsRead(conversationId);
      // Refresh conversations to update unread count
      fetchConversations();
    } catch (err) {
      console.error('Error marking as read:', err);
    }
  };

  const handleSelectConversation = (conversation) => {
    setSelectedConversation(conversation);
    setError(null);
  };

  const formatTime = (timestamp) => {
    if (!timestamp) return '';
    const date = new Date(timestamp);
    const now = new Date();
    const diffInHours = (now - date) / (1000 * 60 * 60);

    if (diffInHours < 1) {
      const minutes = Math.floor((now - date) / (1000 * 60));
      return `${minutes}m ago`;
    } else if (diffInHours < 24) {
      return `${Math.floor(diffInHours)}h ago`;
    } else if (diffInHours < 48) {
      return '1d ago';
    } else {
      return date.toLocaleDateString();
    }
  };

  const formatMessageTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  return (
    <div className="dashboard__content hover-bgc-color">
      <div className="row pb40">
        <div className="col-lg-12">
          <div className="dashboard_title_area">
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <h2>Messages</h2>
                <p className="text">Secure messaging - No personal contact information allowed</p>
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

      {/* Error Alert */}
      {error && (
        <div className="row mb-3">
          <div className="col-lg-12">
            <div className="alert alert-danger alert-dismissible fade show" role="alert">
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

      {/* Messages Layout */}
      <div className="row">
        {/* Sidebar: Chat List */}
        <div className="col-lg-4 col-md-5 mb-4">
          <div className="card chat-sidebar p-3" style={{ height: '600px', overflowY: 'auto' }}>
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
                      selectedConversation?.conversation_id === conv.conversation_id 
                        ? "bg-primary text-white" 
                        : "bg-light"
                    }`}
                    onClick={() => handleSelectConversation(conv)}
                    style={{ cursor: "pointer" }}
                  >
                    <div className="d-flex align-items-start">
                      <div className="flex-grow-1">
                        <div className="d-flex justify-content-between align-items-center mb-1">
                          <strong>{conv.project_title || 'Project'}</strong>
                          {conv.unread_count > 0 && (
                            <span className="badge bg-danger rounded-pill">
                              {conv.unread_count}
                            </span>
                          )}
                        </div>
                        <div className={`small mb-1 ${
                          selectedConversation?.conversation_id === conv.conversation_id 
                            ? "text-white-50" 
                            : "text-muted"
                        }`}>
                          {conv.other_user_name}
                        </div>
                        <div className={`small text-truncate ${
                          selectedConversation?.conversation_id === conv.conversation_id 
                            ? "text-white-50" 
                            : "text-muted"
                        }`}>
                          {conv.last_message || 'No messages yet'}
                        </div>
                        <div className={`small mt-1 ${
                          selectedConversation?.conversation_id === conv.conversation_id 
                            ? "text-white-50" 
                            : "text-muted"
                        }`}>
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

        {/* Main Chat Panel */}
        <div className="col-lg-8 col-md-7">
          {selectedConversation ? (
            <div className="card chat-panel">
              {/* Chat Header */}
              <div className="card-header bg-white border-bottom p-3">
                <h5 className="mb-1">{selectedConversation.project_title || 'Conversation'}</h5>
                <small className="text-muted">
                  With: {selectedConversation.other_user_name}
                </small>
              </div>

              {/* Messages Area */}
              <div 
                className="card-body p-3" 
                style={{ height: '450px', overflowY: 'auto', backgroundColor: '#f8f9fa' }}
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
                          msg.sender_id === currentUserId ? "justify-content-end" : ""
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
                {error && (
                  <div className="alert alert-danger p-2 small mb-2 d-flex justify-content-between align-items-center">
                    <span>{error}</span>
                    <button onClick={() => setError(null)} className="btn-close" style={{ fontSize: "10px" }} aria-label="Close"></button>
                  </div>
                )}
                <form onSubmit={handleSendMessage}>
                  <div className="input-group">
                    <textarea
                      className="form-control"
                      rows="2"
                      placeholder="Type your message... (Max 5000 characters)"
                      value={newMessage}
                      onChange={handleTyping}
                      onKeyPress={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          handleSendMessage(e);
                        }
                      }}
                      disabled={sending}
                      maxLength={5000}
                      style={{ resize: 'none' }}
                    />
                    <button 
                      className="btn btn-primary px-4" 
                      type="submit"
                      disabled={sending || !newMessage.trim()}
                    >
                      {sending ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                          Sending...
                        </>
                      ) : (
                        <>
                          <i className="flaticon-send me-2"></i>
                          Send
                        </>
                      )}
                    </button>
                  </div>
                  <small className="text-muted d-block mt-2">
                    {newMessage.length}/5000 characters
                    {newMessage.length > 0 && (
                      <> • Press Enter to send, Shift+Enter for new line</>
                    )}
                  </small>
                  <small className="text-warning d-block">
                    ⚠️ Do not share phone numbers, emails, or bank details in messages
                  </small>
                </form>
              </div>
            </div>
          ) : (
            <div className="card chat-panel">
              <div className="card-body text-center py-5" style={{ height: '600px' }}>
                <i className="flaticon-chat fs-1 mb-3 d-block text-muted"></i>
                <h5 className="text-muted">Select a conversation to start messaging</h5>
                <p className="text-muted">
                  Choose a conversation from the list to view and send messages
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Custom Styles */}
      <style>{`
        .chat-item {
          transition: all 0.2s ease;
        }
        
        .chat-item:hover {
          transform: translateX(5px);
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
        }

        .message-bubble {
          word-wrap: break-word;
          animation: fadeIn 0.3s ease;
        }

        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .chat-sidebar::-webkit-scrollbar,
        .card-body::-webkit-scrollbar {
          width: 6px;
        }

        .chat-sidebar::-webkit-scrollbar-track,
        .card-body::-webkit-scrollbar-track {
          background: #f1f1f1;
        }

        .chat-sidebar::-webkit-scrollbar-thumb,
        .card-body::-webkit-scrollbar-thumb {
          background: #888;
          border-radius: 3px;
        }

        .chat-sidebar::-webkit-scrollbar-thumb:hover,
        .card-body::-webkit-scrollbar-thumb:hover {
          background: #555;
        }
      `}</style>
    </div>
  );
}
