// Example React Component for Messaging System
// This demonstrates how to integrate the secure messaging API in your frontend

import React, { useState, useEffect } from 'react';

// Use environment variable - configured in .env file
const API_BASE_URL = `${import.meta.env.VITE_API_BASE_URL}/messages`;

const MessagingComponent = ({ projectId, recipientId, authToken }) => {
  const [conversations, setConversations] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch all conversations on component mount
  useEffect(() => {
    fetchConversations();
  }, []);

  // Fetch messages when a conversation is selected
  useEffect(() => {
    if (selectedConversation) {
      fetchMessages(selectedConversation.conversation_id);
      markAsRead(selectedConversation.conversation_id);
    }
  }, [selectedConversation]);

  // Get all conversations
  const fetchConversations = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/conversations`, {
        headers: {
          'Authorization': `Bearer ${authToken}`
        }
      });
      const data = await response.json();
      if (data.success) {
        setConversations(data.data);
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError('Failed to fetch conversations');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Create or get a conversation
  const createConversation = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/conversations`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authToken}`
        },
        body: JSON.stringify({
          project_id: projectId,
          recipient_id: recipientId
        })
      });
      const data = await response.json();
      if (data.success) {
        setSelectedConversation(data.data);
        fetchConversations(); // Refresh conversation list
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError('Failed to create conversation');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Fetch messages for a conversation
  const fetchMessages = async (conversationId) => {
    try {
      setLoading(true);
      const response = await fetch(
        `${API_BASE_URL}/conversations/${conversationId}/messages?limit=50&offset=0`,
        {
          headers: {
            'Authorization': `Bearer ${authToken}`
          }
        }
      );
      const data = await response.json();
      if (data.success) {
        setMessages(data.data.messages);
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError('Failed to fetch messages');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Send a message
  const sendMessage = async (e) => {
    e.preventDefault();
    
    if (!newMessage.trim()) {
      setError('Message cannot be empty');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch(
        `${API_BASE_URL}/conversations/${selectedConversation.conversation_id}/messages`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${authToken}`
          },
          body: JSON.stringify({
            message_text: newMessage,
            attachments: []
          })
        }
      );
      
      const data = await response.json();
      
      if (data.success) {
        // Add new message to the list
        setMessages([...messages, data.data]);
        setNewMessage('');
        // Refresh conversations to update last message
        fetchConversations();
      } else {
        // This will show validation errors (e.g., sensitive information detected)
        setError(data.message);
      }
    } catch (err) {
      setError('Failed to send message');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Mark messages as read
  const markAsRead = async (conversationId) => {
    try {
      await fetch(
        `${API_BASE_URL}/conversations/${conversationId}/read`,
        {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${authToken}`
          }
        }
      );
      // Refresh conversations to update unread count
      fetchConversations();
    } catch (err) {
      console.error('Failed to mark as read:', err);
    }
  };

  return (
    <div className="messaging-container">
      <div className="conversations-sidebar">
        <h3>Conversations</h3>
        
        {/* Create new conversation button */}
        {projectId && recipientId && (
          <button onClick={createConversation} disabled={loading}>
            Start New Conversation
          </button>
        )}

        {/* Conversation list */}
        <div className="conversation-list">
          {conversations.map((conv) => (
            <div
              key={conv.conversation_id}
              className={`conversation-item ${
                selectedConversation?.conversation_id === conv.conversation_id
                  ? 'active'
                  : ''
              }`}
              onClick={() => setSelectedConversation(conv)}
            >
              <h4>{conv.project_title}</h4>
              <p className="other-user">{conv.other_user_name}</p>
              <p className="last-message">{conv.last_message}</p>
              {conv.unread_count > 0 && (
                <span className="unread-badge">{conv.unread_count}</span>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="messages-panel">
        {selectedConversation ? (
          <>
            <div className="messages-header">
              <h3>Messages</h3>
            </div>

            {/* Error display */}
            {error && (
              <div className="error-message">
                <strong>⚠️ Error:</strong> {error}
                <button onClick={() => setError(null)}>×</button>
              </div>
            )}

            {/* Messages list */}
            <div className="messages-list">
              {messages.map((msg) => (
                <div
                  key={msg.message_id}
                  className={`message ${
                    msg.sender_id === authToken ? 'sent' : 'received'
                  }`}
                >
                  <div className="message-header">
                    <span className="sender">{msg.sender_name}</span>
                    <span className="timestamp">
                      {new Date(msg.created_at).toLocaleString()}
                    </span>
                  </div>
                  <div className="message-text">{msg.message_text}</div>
                  {msg.is_read && (
                    <span className="read-status">✓ Read</span>
                  )}
                </div>
              ))}
            </div>

            {/* Message input */}
            <form className="message-input" onSubmit={sendMessage}>
              <textarea
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Type your message... (No phone numbers, emails, or bank details allowed)"
                rows="3"
                maxLength="5000"
                disabled={loading}
              />
              <div className="input-footer">
                <span className="char-count">
                  {newMessage.length}/5000
                </span>
                <button type="submit" disabled={loading || !newMessage.trim()}>
                  {loading ? 'Sending...' : 'Send'}
                </button>
              </div>
            </form>
          </>
        ) : (
          <div className="no-conversation">
            <p>Select a conversation to start messaging</p>
          </div>
        )}
      </div>

      <style jsx>{`
        .messaging-container {
          display: flex;
          height: 600px;
          border: 1px solid #ddd;
          border-radius: 8px;
          overflow: hidden;
        }

        .conversations-sidebar {
          width: 300px;
          border-right: 1px solid #ddd;
          overflow-y: auto;
          padding: 15px;
          background: #f8f9fa;
        }

        .conversation-item {
          padding: 12px;
          border-bottom: 1px solid #e0e0e0;
          cursor: pointer;
          transition: background 0.2s;
        }

        .conversation-item:hover {
          background: #e9ecef;
        }

        .conversation-item.active {
          background: #007bff;
          color: white;
        }

        .unread-badge {
          background: #dc3545;
          color: white;
          padding: 2px 8px;
          border-radius: 12px;
          font-size: 12px;
          margin-left: 8px;
        }

        .messages-panel {
          flex: 1;
          display: flex;
          flex-direction: column;
        }

        .messages-list {
          flex: 1;
          overflow-y: auto;
          padding: 15px;
          background: #fff;
        }

        .message {
          margin-bottom: 15px;
          padding: 10px;
          border-radius: 8px;
          max-width: 70%;
        }

        .message.sent {
          background: #007bff;
          color: white;
          margin-left: auto;
        }

        .message.received {
          background: #e9ecef;
        }

        .error-message {
          background: #f8d7da;
          color: #721c24;
          padding: 12px;
          margin: 10px;
          border-radius: 4px;
          border: 1px solid #f5c6cb;
        }

        .message-input {
          padding: 15px;
          border-top: 1px solid #ddd;
          background: #f8f9fa;
        }

        .message-input textarea {
          width: 100%;
          padding: 10px;
          border: 1px solid #ddd;
          border-radius: 4px;
          font-family: inherit;
          resize: vertical;
        }

        .input-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-top: 8px;
        }

        .char-count {
          font-size: 12px;
          color: #6c757d;
        }

        button {
          padding: 8px 16px;
          background: #007bff;
          color: white;
          border: none;
          border-radius: 4px;
          cursor: pointer;
        }

        button:disabled {
          background: #6c757d;
          cursor: not-allowed;
        }
      `}</style>
    </div>
  );
};

export default MessagingComponent;
