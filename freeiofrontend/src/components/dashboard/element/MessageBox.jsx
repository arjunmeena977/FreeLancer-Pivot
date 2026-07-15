import { useMemo, useRef, useState } from "react";
import { useFilePicker } from "@/hooks/useFilePicker";
import FilePickerDemoModal from "./FilePickerDemoModal";

export default function MessageBox({
  selectedConversation,
  messages = [],
  currentUserId,
  newMessage,
  selectedFiles = [],
  onInputChange,
  onFilesSelected,
  onRemoveSelectedFile,
  onSendMessage,
  canSend = false,
  sending = false,
  typing = false,
  messagesEndRef,
}) {
  const fileInputRef = useRef(null);
  const [showUploadMenu, setShowUploadMenu] = useState(false);
  const [uploadError, setUploadError] = useState(null);

  const {
    loading: pickerLoading,
    pickFromGoogleDrive,
    pickFromDropbox,
    showDemoModal,
    setShowDemoModal,
    demoType,
    handleSelectDemoFile,
  } = useFilePicker({
    onFilesSelected: (files) => {
      onFilesSelected?.(files);
    },
    onError: (err) => {
      setUploadError(err);
      setTimeout(() => setUploadError(null), 5000);
    },
  });

  const otherName = selectedConversation?.other_user_name || "Conversation";
  const otherAvatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(otherName)}&size=48&background=1d78d3&color=fff&bold=true`;
  const apiBase = import.meta.env.VITE_API_BASE_URL || "";

  const apiOrigin = useMemo(() => {
    return apiBase.replace(/\/api\/?$/, "");
  }, [apiBase]);

  const formatMessageTime = (timestamp) => {
    if (!timestamp) return "";
    return new Date(timestamp).toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  };

  const normalizeAttachment = (attachment) => {
    if (!attachment) return null;

    if (typeof attachment === "string") {
      try {
        const parsed = JSON.parse(attachment);
        if (parsed && typeof parsed === "object") {
          attachment = parsed;
        } else {
          attachment = { file_url: attachment };
        }
      } catch {
        attachment = { file_url: attachment };
      }
    }

    const fileUrl = attachment.file_url || attachment.url || null;
    const fileName = attachment.file_name || attachment.original_name || attachment.name || (fileUrl ? fileUrl.split("/").pop() : "attachment");
    const downloadUrl = attachment.download_url || fileUrl;

    return {
      fileUrl,
      fileName,
      downloadUrl,
      fileSize: attachment.file_size,
    };
  };

  const toAbsoluteUrl = (url) => {
    if (!url) return "#";
    if (/^https?:\/\//i.test(url)) return url;
    if (!apiOrigin) return url;
    return `${apiOrigin}${url}`;
  };

  const formatFileSize = (bytes) => {
    const size = Number(bytes);
    if (!size || Number.isNaN(size)) return "";
    if (size < 1024) return `${size} B`;
    if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
    return `${(size / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <>
      <div className="message_container mt30-md">
        <div className="user_heading px-0 mx30">
          <div className="wrap">
            <img
              className="img-fluid mr10"
              src={otherAvatar}
              alt={otherName}
              style={{ width: 48, height: 48, borderRadius: "50%", objectFit: "cover" }}
            />
            <div className="meta d-sm-flex justify-content-sm-between align-items-center">
              <div className="authors">
                <h6 className="name mb-0">{otherName}</h6>
                <p className="preview">{typing ? "Typing..." : "Active"}</p>
              </div>
              <div>
                <a className="text-decoration-underline fz14 fw500 text-red ff-heading">
                  Conversation
                </a>
              </div>
            </div>
          </div>
        </div>
        <div className="inbox_chatting_box">
          <ul className="chatting_content">
            {messages.length === 0 ? (
              <li className="sent float-start">
                <div className="d-flex align-items-center mb15">
                  <img
                    className="img-fluid rounded-circle align-self-start mr10"
                    src={otherAvatar}
                    alt={otherName}
                    style={{ width: 34, height: 34, objectFit: "cover" }}
                  />
                  <div className="title fz15">{otherName}</div>
                </div>
                <p>No messages yet. Say hello to start chatting.</p>
              </li>
            ) : (
              messages.map((msg) => {
                const mine = String(msg.sender_id) === String(currentUserId);
                return (
                  <li
                    key={msg.message_id || `${msg.created_at}-${msg.sender_id}`}
                    className={`${mine ? "reply float-end" : "sent float-start"}`}
                  >
                    {mine ? (
                      <div className="d-flex align-items-center justify-content-end mb15">
                        <div className="title fz15">
                          <small className="mr10">{formatMessageTime(msg.created_at)}</small> You
                        </div>
                        <img
                          className="img-fluid rounded-circle align-self-end ml10"
                          src={`https://ui-avatars.com/api/?name=You&size=34&background=1d78d3&color=fff&bold=true`}
                          alt="You"
                          style={{ width: 34, height: 34, objectFit: "cover" }}
                        />
                      </div>
                    ) : (
                      <div className="d-flex align-items-center mb15">
                        <img
                          className="img-fluid rounded-circle align-self-start mr10"
                          src={otherAvatar}
                          alt={otherName}
                          style={{ width: 34, height: 34, objectFit: "cover" }}
                        />
                        <div className="title fz15">
                          {otherName} <small className="ml10">{formatMessageTime(msg.created_at)}</small>
                        </div>
                      </div>
                    )}
                    {msg.message_text && <p>{msg.message_text}</p>}
                    {Array.isArray(msg.attachments) && msg.attachments.length > 0 && (
                      <div className="mt-2 d-flex flex-column gap-2">
                        {msg.attachments.map((rawAttachment, index) => {
                          const attachment = normalizeAttachment(rawAttachment);
                          if (!attachment) return null;

                          return (
                            <a
                              key={`${msg.message_id || msg.created_at}-att-${index}`}
                              href={toAbsoluteUrl(attachment.downloadUrl)}
                              target="_blank"
                              rel="noreferrer"
                              className="d-inline-flex align-items-center"
                              style={{ color: mine ? "#ffffff" : "#1d78d3", textDecoration: "underline", gap: 6 }}
                            >
                              <i className="fal fa-paperclip" />
                              <span>{attachment.fileName}</span>
                              {attachment.fileSize ? <small>({formatFileSize(attachment.fileSize)})</small> : null}
                            </a>
                          );
                        })}
                      </div>
                    )}
                  </li>
                );
              })
            )}
            {typing && (
              <li className="sent float-start">
                <div className="d-flex align-items-center mb15">
                  <img
                    className="img-fluid rounded-circle align-self-start mr10"
                    src={otherAvatar}
                    alt={otherName}
                    style={{ width: 34, height: 34, objectFit: "cover" }}
                  />
                  <div className="title fz15">{otherName}</div>
                </div>
                <p>Typing...</p>
              </li>
            )}
            <li className="clearfix" style={{ listStyle: "none" }} ref={messagesEndRef} />
          </ul>
        </div>
        <div className="mi_text">
          <div className="message_input">
            {selectedFiles.length > 0 && (
              <div className="px-3 pt-2 d-flex flex-wrap" style={{ gap: 8 }}>
                {selectedFiles.map((file, index) => (
                  <span
                    key={`${file.name}-${index}`}
                    className="badge bg-light text-dark d-inline-flex align-items-center"
                    style={{ border: "1px solid #dbe3ea", gap: 6, padding: "8px 10px" }}
                  >
                    <i className="fal fa-file" />
                    <span>{file.name}</span>
                    <button
                      type="button"
                      className="btn btn-link p-0 text-danger"
                      onClick={() => onRemoveSelectedFile?.(index)}
                      aria-label="Remove file"
                    >
                      <i className="fal fa-times" />
                    </button>
                  </span>
                ))}
              </div>
            )}

            <form className="d-flex align-items-center" onSubmit={onSendMessage}>
              <input
                ref={fileInputRef}
                type="file"
                style={{ display: "none" }}
                multiple
                onChange={(e) => {
                  onFilesSelected?.(e.target.files);
                  e.target.value = "";
                }}
              />
              <div style={{ position: "relative", width: "100%" }}>
                <button
                  type="button"
                  className="btn"
                  onClick={() => setShowUploadMenu(!showUploadMenu)}
                  disabled={sending || pickerLoading || !selectedConversation}
                  title="Attach file"
                  style={{
                    position: "absolute",
                    left: 8,
                    top: "50%",
                    transform: "translateY(-50%)",
                    zIndex: 10,
                    padding: 0,
                    width: 30,
                    height: 30,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {pickerLoading ? (
                    <span className="spinner-border spinner-border-sm text-primary" style={{ width: 16, height: 16 }} />
                  ) : (
                    <i className="fal fa-paperclip" style={{ fontSize: 18, color: "#1d78d3" }} />
                  )}
                </button>

                {/* File Upload Popover Menu */}
                {showUploadMenu && (
                  <>
                    <div
                      style={{
                        position: "fixed",
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        zIndex: 9,
                      }}
                      onClick={() => setShowUploadMenu(false)}
                    />
                    
                    <div
                      style={{
                        position: "absolute",
                        bottom: "100%",
                        left: 8,
                        marginBottom: 10,
                        width: 220,
                        background: "rgba(255, 255, 255, 0.95)",
                        backdropFilter: "blur(8px)",
                        border: "1px solid rgba(226, 232, 240, 0.8)",
                        borderRadius: "12px",
                        boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)",
                        padding: "8px 0",
                        zIndex: 10,
                        animation: "fadeInUp 0.2s cubic-bezier(0.16, 1, 0.3, 1)",
                      }}
                    >
                      <button
                        type="button"
                        className="dropdown-item d-flex align-items-center py-2 px-3 text-start"
                        style={{ border: "none", background: "none", width: "100%", gap: 10, cursor: "pointer", transition: "background 0.2s" }}
                        onClick={() => {
                          setShowUploadMenu(false);
                          fileInputRef.current?.click();
                        }}
                      >
                        <i className="fal fa-laptop text-secondary" style={{ fontSize: 16, width: 20 }} />
                        <span className="fz14 text-dark">Local Computer</span>
                      </button>

                      <button
                        type="button"
                        className="dropdown-item d-flex align-items-center py-2 px-3 text-start"
                        style={{ border: "none", background: "none", width: "100%", gap: 10, cursor: "pointer", transition: "background 0.2s" }}
                        onClick={() => {
                          setShowUploadMenu(false);
                          pickFromGoogleDrive();
                        }}
                      >
                        <i className="fab fa-google-drive" style={{ fontSize: 16, width: 20, color: "#34a853" }} />
                        <span className="fz14 text-dark">Google Drive</span>
                      </button>

                      <button
                        type="button"
                        className="dropdown-item d-flex align-items-center py-2 px-3 text-start"
                        style={{ border: "none", background: "none", width: "100%", gap: 10, cursor: "pointer", transition: "background 0.2s" }}
                        onClick={() => {
                          setShowUploadMenu(false);
                          pickFromDropbox();
                        }}
                      >
                        <i className="fab fa-dropbox" style={{ fontSize: 16, width: 20, color: "#0061ff" }} />
                        <span className="fz14 text-dark">Dropbox</span>
                      </button>
                    </div>
                  </>
                )}

                <input
                  className="form-control"
                  type="search"
                  placeholder="Type a Message"
                  value={newMessage}
                  onChange={onInputChange}
                  disabled={sending || pickerLoading || !selectedConversation}
                  style={{ paddingLeft: 48 }}
                />
              </div>
              <button
                type="submit"
                className="btn ud-btn btn-thm"
                disabled={sending || pickerLoading || !canSend || !selectedConversation}
                style={{ marginLeft: 10 }}
              >
                {sending ? "Sending..." : "Send Message"}
                <i className="fal fa-arrow-right-long" />
              </button>
            </form>

            {uploadError && (
              <div className="px-3 py-1 text-danger small" style={{ zIndex: 1 }}>
                <i className="fal fa-exclamation-circle me-1" /> {uploadError}
              </div>
            )}
            {pickerLoading && (
              <div className="px-3 py-1 text-primary small d-flex align-items-center" style={{ gap: 8, zIndex: 1 }}>
                <span className="spinner-border spinner-border-sm" role="status" style={{ width: 12, height: 12 }} />
                <span>Downloading file...</span>
              </div>
            )}
          </div>
        </div>
      </div>

      <FilePickerDemoModal
        isOpen={showDemoModal}
        onClose={() => setShowDemoModal(false)}
        type={demoType}
        onSelect={handleSelectDemoFile}
      />
    </>
  );
}
