import { useState, useEffect, useRef } from "react";
import {
  validateMessage,
  getWarningMessage,
  logViolation,
  shouldBlockUser,
  blockUser,
} from "@/services/messageValidationService";
import "./messages.css";

export default function Messages({ freelancerId, clientId, projectId }) {
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showWarning, setShowWarning] = useState(false);
  const [warningData, setWarningData] = useState(null);
  const [blockModalOpen, setBlockModalOpen] = useState(false);
  const [userToBlock, setUserToBlock] = useState(null);
  const [blockReason, setBlockReason] = useState("");
  const messagesEndRef = useRef(null);
  const currentUserId = localStorage.getItem("userId");
  const isFreelancer = currentUserId === freelancerId;

  // Fetch messages on mount
  useEffect(() => {
    fetchMessages();
    const interval = setInterval(fetchMessages, 3000); // Poll every 3 seconds
    return () => clearInterval(interval);
  }, [projectId]);

  // Auto-scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const fetchMessages = async () => {
    try {
      const response = await fetch(
        `/api/messages/${projectId}?userId=${currentUserId}`
      );
      const data = await response.json();
      setMessages(data.messages || []);
    } catch (error) {
      console.error("Error fetching messages:", error);
    }
  };

  const handleSendMessage = (e) => {
    e.preventDefault();

    if (!inputMessage.trim()) return;

    // Validate message
    const validation = validateMessage(inputMessage);

    // If violations found, show warning
    if (!validation.isValid) {
      setWarningData({
        message: inputMessage,
        violations: validation.violations,
        severity: validation.severity,
      });
      setShowWarning(true);
      return;
    }

    // Send valid message
    sendMessage(inputMessage);
  };

  const sendMessage = async (message) => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/messages/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectId,
          senderId: currentUserId,
          senderType: isFreelancer ? "freelancer" : "client",
          receiverId: isFreelancer ? clientId : freelancerId,
          content: message,
          timestamp: new Date(),
        }),
      });

      if (response.ok) {
        setInputMessage("");
        setShowWarning(false);
        fetchMessages();
      }
    } catch (error) {
      console.error("Error sending message:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleWarningIgnore = () => {
    // Log violation
    if (warningData) {
      logViolation(
        currentUserId,
        warningData.message,
        warningData.violations,
        warningData.severity
      );

      // Send message anyway (will be flagged)
      sendMessage(warningData.message);
    }
  };

  const handleWarningCancel = () => {
    setShowWarning(false);
    setWarningData(null);
    setInputMessage("");
  };

  const handleBlockUser = async () => {
    if (!userToBlock || !blockReason.trim()) return;

    const success = await blockUser(userToBlock, blockReason);
    if (success) {
      setBlockModalOpen(false);
      setUserToBlock(null);
      setBlockReason("");
      alert("User has been blocked successfully.");
      // Refresh or redirect
    }
  };

  const openBlockModal = (userId) => {
    setUserToBlock(userId);
    setBlockModalOpen(true);
  };

  return (
    <div className="messages-container">
      {/* Header */}
      <div className="messages-header">
        <h3>Messages</h3>
        {!isFreelancer && (
          <button
            className="btn-block-user"
            onClick={() =>
              openBlockModal(freelancerId)
            }
            title="Block this freelancer"
          >
            🚫 Block
          </button>
        )}
        {isFreelancer && (
          <button
            className="btn-block-user"
            onClick={() => openBlockModal(clientId)}
            title="Block this client"
          >
            🚫 Block
          </button>
        )}
      </div>

      {/* Messages List */}
      <div className="messages-list">
        {messages.length === 0 ? (
          <div className="empty-state">
            <p>📬 No messages yet. Start the conversation!</p>
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={`message ${
                msg.senderId === currentUserId ? "sent" : "received"
              } ${msg.flagged ? "flagged" : ""}`}
            >
              <div className="message-content">
                <p className="message-text">{msg.content}</p>
                {msg.flagged && (
                  <span className="violation-badge">⚠️ Flagged</span>
                )}
                <span className="message-time">
                  {new Date(msg.timestamp).toLocaleTimeString()}
                </span>
              </div>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Section */}
      <form className="messages-input-form" onSubmit={handleSendMessage}>
        <div className="input-wrapper">
          <textarea
            placeholder="Type your message... (Keep personal info confidential)"
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            disabled={isLoading}
            maxLength={1000}
            rows={3}
          />
          <div className="char-count">
            {inputMessage.length}/1000
          </div>
          <button
            type="submit"
            disabled={isLoading || !inputMessage.trim()}
            className="btn-send"
          >
            {isLoading ? "Sending..." : "Send Message"}
          </button>
        </div>
      </form>

      {/* Warning Modal */}
      {showWarning && warningData && (
        <div className="modal-overlay">
          <div className="warning-modal">
            <div
              className={`modal-header severity-${warningData.severity}`}
            >
              <h4>⚠️ Message Not Allowed</h4>
            </div>

            <div className="modal-content">
              <p className="warning-title">Your message contains restricted information:</p>

              <ul className="violations-list">
                {warningData.violations.map((violation, idx) => (
                  <li key={idx} className={`severity-${violation.severity}`}>
                    <strong>{violation.type.replace(/_/g, " ")}:</strong>{" "}
                    {violation.message}
                  </li>
                ))}
              </ul>

              <div className="warning-rules">
                <h5>📋 Platform Rules:</h5>
                <ul>
                  <li>✅ Keep all communication on the platform</li>
                  <li>❌ Don't share phone numbers or emails</li>
                  <li>❌ Don't share bank/payment details</li>
                  <li>❌ Don't share personal addresses</li>
                  <li>❌ Don't share WhatsApp, Telegram, or other contact info</li>
                  <li>❌ Don't ask to move communication outside</li>
                </ul>
              </div>

              <p className="warning-consequence">
                Repeated violations may result in account suspension or permanent blocking.
              </p>
            </div>

            <div className="modal-actions">
              <button
                className="btn-cancel"
                onClick={handleWarningCancel}
              >
                Edit Message
              </button>
              <button
                className="btn-danger"
                onClick={handleWarningIgnore}
              >
                Send Anyway (Will be Flagged)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Block User Modal */}
      {blockModalOpen && (
        <div className="modal-overlay">
          <div className="block-modal">
            <h4>🚫 Block User</h4>

            <div className="form-group">
              <label>Reason for blocking:</label>
              <textarea
                placeholder="Please provide a reason..."
                value={blockReason}
                onChange={(e) => setBlockReason(e.target.value)}
                rows={4}
              />
            </div>

            <div className="block-consequences">
              <h5>Consequences of blocking:</h5>
              <ul>
                <li>User cannot message you anymore</li>
                <li>User cannot see your profile</li>
                <li>All messages will be hidden</li>
                <li>If reported for violations, account may be suspended</li>
              </ul>
            </div>

            <div className="modal-actions">
              <button
                className="btn-cancel"
                onClick={() => setBlockModalOpen(false)}
              >
                Cancel
              </button>
              <button
                className="btn-block"
                onClick={handleBlockUser}
                disabled={!blockReason.trim()}
              >
                Confirm Block
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
