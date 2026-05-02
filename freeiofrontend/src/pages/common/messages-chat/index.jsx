import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import ClientDashboardLayout from "@/components/dashboard/ClientDashboardLayout";
import FreelancerDashboardLayout from "@/components/dashboard/FreelancerDashboardLayout";
import DashboardNavigation from "@/components/dashboard/header/DashboardNavigation";
import UserChatList1 from "@/components/dashboard/card/UserChatList1";
import MessageBox from "@/components/dashboard/element/MessageBox";
import MobileNavigation2 from "@/components/header/MobileNavigation2";
import MetaComponent from "@/components/common/MetaComponent";
import { useSocket } from "@/context/SocketContext";
import { getConversations, getMessages, markAsRead, sendMessage, uploadMessageAttachment } from "@/services/messageApi";

const metadata = {
  title: "Freeio - Messages",
};

export default function UnifiedMessagesChat() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();

  const [conversations, setConversations] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [searchText, setSearchText] = useState("");
  const [newMessage, setNewMessage] = useState("");
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [loadingConversations, setLoadingConversations] = useState(false);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(null);
  const [typingUsers, setTypingUsers] = useState({});

  const messagesEndRef = useRef(null);
  const initialSelectionAppliedRef = useRef(false);
  const typingTimeoutRef = useRef(null);

  const { socket, connected, joinConversation, leaveConversation, startTyping, stopTyping } = useSocket();

  const userType = user?.user_type;
  const conversationId = searchParams.get("conversationId");
  const currentUser = (() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "{}");
    } catch {
      return {};
    }
  })();
  const currentUserId = localStorage.getItem("user_id") || currentUser?.id || currentUser?.user_id;

  // Choose layout based on user type
  const DashboardLayout = userType === 'freelancer' ? FreelancerDashboardLayout : ClientDashboardLayout;

  const fetchConversations = useCallback(async () => {
    try {
      setLoadingConversations(true);
      setError(null);

      const response = await getConversations();
      if (!response?.success) return;

      const list = Array.isArray(response.data) ? response.data : [];
      setConversations(list);

      if (!list.length) {
        setSelectedConversation(null);
        return;
      }

      if (!initialSelectionAppliedRef.current && conversationId) {
        const target = list.find((c) => c.conversation_id === conversationId);
        if (target) {
          setSelectedConversation(target);
          initialSelectionAppliedRef.current = true;
          return;
        }
      }

      setSelectedConversation((prev) => {
        if (!prev) return list[0];
        const keep = list.find((c) => c.conversation_id === prev.conversation_id);
        return keep || list[0];
      });
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to load conversations");
    } finally {
      setLoadingConversations(false);
    }
  }, [conversationId]);

  const fetchConversationMessages = useCallback(async (targetConversationId) => {
    if (!targetConversationId) {
      setMessages([]);
      return;
    }
    try {
      setLoadingMessages(true);
      const response = await getMessages(targetConversationId, 50, 0);
      if (response?.success) {
        setMessages(response?.data?.messages || []);
      }
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to load messages");
    } finally {
      setLoadingMessages(false);
    }
  }, []);

  useEffect(() => {
    fetchConversations();
  }, [fetchConversations]);

  useEffect(() => {
    if (!selectedConversation?.conversation_id) return;

    fetchConversationMessages(selectedConversation.conversation_id);
    markAsRead(selectedConversation.conversation_id).catch(() => {});

    if (connected) {
      joinConversation(selectedConversation.conversation_id);
    }

    return () => {
      if (connected) {
        leaveConversation(selectedConversation.conversation_id);
      }
    };
  }, [selectedConversation?.conversation_id, connected, joinConversation, leaveConversation, fetchConversationMessages]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (!socket || !connected) return;

    const handleNewMessage = ({ conversationId: incomingConversationId, message }) => {
      if (selectedConversation?.conversation_id === incomingConversationId) {
        setMessages((prev) => {
          const exists = prev.some((m) => String(m.message_id) === String(message.message_id));
          return exists ? prev : [...prev, message];
        });
      }
      fetchConversations();
    };

    const handleConversationUpdate = () => {
      fetchConversations();
    };

    const handleTyping = ({ conversationId: incomingConversationId, userId, isTyping }) => {
      if (selectedConversation?.conversation_id !== incomingConversationId) return;
      if (String(userId) === String(currentUserId)) return;
      setTypingUsers((prev) => ({ ...prev, [userId]: isTyping }));
    };

    socket.on("message:new", handleNewMessage);
    socket.on("conversation:update", handleConversationUpdate);
    socket.on("user:typing", handleTyping);

    return () => {
      socket.off("message:new", handleNewMessage);
      socket.off("conversation:update", handleConversationUpdate);
      socket.off("user:typing", handleTyping);
    };
  }, [socket, connected, selectedConversation?.conversation_id, currentUserId, fetchConversations]);

  const filteredConversations = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    if (!q) return conversations;
    return conversations.filter((conv) => {
      const name = String(conv?.other_user_name || "").toLowerCase();
      const msg = String(conv?.last_message || "").toLowerCase();
      return name.includes(q) || msg.includes(q);
    });
  }, [conversations, searchText]);

  const formatRelativeTime = (timestamp) => {
    if (!timestamp) return "";
    const date = new Date(timestamp);
    const now = new Date();
    const diffMin = Math.floor((now - date) / (1000 * 60));
    if (diffMin < 1) return "now";
    if (diffMin < 60) return `${diffMin}m`;
    const diffHours = Math.floor(diffMin / 60);
    if (diffHours < 24) return `${diffHours}h`;
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays < 7) return `${diffDays}d`;
    return date.toLocaleDateString();
  };

  const chatListItems = filteredConversations.map((conv) => ({
    id: conv.conversation_id,
    img: `https://ui-avatars.com/api/?name=${encodeURIComponent(conv.other_user_name || "User")}&size=48&background=1d78d3&color=fff&bold=true`,
    name: conv.other_user_name || "Unknown User",
    title: conv.last_message || "No messages yet",
    unreadCount: Number(conv.unread_count || 0),
    timeText: formatRelativeTime(conv.last_message_at || conv.created_at),
  }));

  const handleTypingChange = (e) => {
    const value = e.target.value;
    setNewMessage(value);

    if (!connected || !selectedConversation) return;

    const recipientId =
      String(selectedConversation.participant_1) === String(currentUserId)
        ? selectedConversation.participant_2
        : selectedConversation.participant_1;

    startTyping(selectedConversation.conversation_id, recipientId);

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      stopTyping(selectedConversation.conversation_id, recipientId);
    }, 1200);
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if ((!newMessage.trim() && selectedFiles.length === 0) || !selectedConversation) return;

    try {
      setSending(true);
      setError(null);

      const recipientId =
        String(selectedConversation.participant_1) === String(currentUserId)
          ? selectedConversation.participant_2
          : selectedConversation.participant_1;
      stopTyping(selectedConversation.conversation_id, recipientId);

      const uploadedAttachments = [];
      if (selectedFiles.length > 0) {
        for (const file of selectedFiles) {
          const uploadResponse = await uploadMessageAttachment(selectedConversation.conversation_id, file);
          if (uploadResponse?.data) {
            uploadedAttachments.push(uploadResponse.data);
          }
        }
      }

      const response = await sendMessage(
        selectedConversation.conversation_id,
        newMessage.trim(),
        uploadedAttachments
      );

      if (response?.success && response?.data) {
        setMessages((prev) => {
          const exists = prev.some((m) => String(m.message_id) === String(response.data.message_id));
          return exists ? prev : [...prev, response.data];
        });
        setNewMessage("");
        setSelectedFiles([]);
      }
      fetchConversations();
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to send message");
    } finally {
      setSending(false);
    }
  };

  const handleAttachmentSelection = (fileList) => {
    if (!fileList || fileList.length === 0) return;

    const files = Array.from(fileList);
    const maxFileSize = 25 * 1024 * 1024;
    const validFiles = files.filter((file) => file.size <= maxFileSize);

    if (validFiles.length !== files.length) {
      setError("Some files were skipped because they exceed 25MB.");
    }

    setSelectedFiles((prev) => [...prev, ...validFiles].slice(0, 5));
  };

  const removeSelectedFile = (indexToRemove) => {
    setSelectedFiles((prev) => prev.filter((_, index) => index !== indexToRemove));
  };

  const canSend = useMemo(() => {
    return Boolean(newMessage.trim() || selectedFiles.length > 0);
  }, [newMessage, selectedFiles]);

  return (
    <>
      <MetaComponent meta={metadata} />
      <MobileNavigation2 />
      <DashboardLayout>
        <div className="dashboard__content hover-bgc-color">
          <div className="row pb40">
            <div className="col-lg-12">
              <DashboardNavigation />
            </div>
            <div className="col-lg-12">
              <div className="dashboard_title_area d-flex justify-content-between align-items-center">
                <div>
                  <h2>Messages</h2>
                  <p className="text">View and manage all your recent messages.</p>
                </div>
                <div>
                  {connected ? (
                    <span className="badge bg-success">Connected</span>
                  ) : (
                    <span className="badge bg-warning text-dark">Connecting...</span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {error && (
            <div className="row mb20">
              <div className="col-lg-12">
                <div className="alert alert-danger mb-0">{error}</div>
              </div>
            </div>
          )}

          <div className="row mb40">
            <div className="col-lg-6 col-xl-5 col-xxl-4">
              <div className="message_container">
                <div className="inbox_user_list">
                  <div className="iu_heading pr35">
                    <div className="chat_user_search">
                      <form className="d-flex align-items-center" onSubmit={(e) => e.preventDefault()}>
                        <button className="btn" type="button">
                          <span className="far fa-magnifying-glass" />
                        </button>
                        <input
                          className="form-control"
                          type="search"
                          placeholder="Search"
                          aria-label="Search"
                          value={searchText}
                          onChange={(e) => setSearchText(e.target.value)}
                        />
                      </form>
                    </div>
                  </div>

                  <div className="chat-member-list pr20">
                    {loadingConversations && !chatListItems.length ? (
                      <div className="text-center py-4">Loading conversations...</div>
                    ) : !chatListItems.length ? (
                      <div className="text-center py-4 text-muted">No conversations found</div>
                    ) : (
                      chatListItems.map((item) => (
                        <div key={item.id} className="list-item pt5" onClick={() => {
                          const conv = conversations.find((c) => c.conversation_id === item.id);
                          if (conv) setSelectedConversation(conv);
                        }}>
                          <a
                            className={selectedConversation?.conversation_id === item.id ? "active" : ""}
                            style={{ cursor: "pointer" }}
                          >
                            <UserChatList1 data={item} />
                          </a>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="col-lg-6 col-xl-7 col-xxl-8">
              <MessageBox
                selectedConversation={selectedConversation}
                messages={messages}
                currentUserId={currentUserId}
                newMessage={newMessage}
                selectedFiles={selectedFiles}
                onInputChange={handleTypingChange}
                onFilesSelected={handleAttachmentSelection}
                onRemoveSelectedFile={removeSelectedFile}
                onSendMessage={handleSendMessage}
                canSend={canSend}
                sending={sending || loadingMessages}
                typing={Object.values(typingUsers).some(Boolean)}
                messagesEndRef={messagesEndRef}
              />
            </div>
          </div>
        </div>
      </DashboardLayout>
    </>
  );
}
