import React, { useState } from "react";

const GOOGLE_FILES = [
  { id: "g1", name: "Mock_Resume.pdf", size: "1.2 MB", type: "application/pdf", content: "PDF Resume Content" },
  { id: "g2", name: "Project_Specification.docx", size: "450 KB", type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", content: "Word Document Content" },
  { id: "g3", name: "Logo_Redesign_Draft.png", size: "2.4 MB", type: "image/png", content: "Image File Data" },
];

const DROPBOX_FILES = [
  { id: "d1", name: "Freelancer_Agreement.pdf", size: "820 KB", type: "application/pdf", content: "PDF Agreement Content" },
  { id: "d2", name: "Wireframes_V2.zip", size: "12.5 MB", type: "application/zip", content: "Zip Archive Content" },
  { id: "d3", name: "Database_Schema.png", size: "620 KB", type: "image/png", content: "Image File Data" },
];

export default function FilePickerDemoModal({ isOpen, onClose, type, onSelect }) {
  const [selectedIds, setSelectedIds] = useState([]);

  if (!isOpen) return null;

  const title = type === "google" ? "Google Drive (Demo Mode)" : "Dropbox (Demo Mode)";
  const icon = type === "google" ? "fab fa-google-drive" : "fab fa-dropbox";
  const brandColor = type === "google" ? "#34a853" : "#0061ff";
  const files = type === "google" ? GOOGLE_FILES : DROPBOX_FILES;

  const toggleSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleImport = () => {
    const selectedFiles = files.filter((f) => selectedIds.includes(f.id));
    if (selectedFiles.length > 0) {
      onSelect(selectedFiles);
    }
  };

  return (
    <div
      className="modal-backdrop d-flex align-items-center justify-content-center"
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: "rgba(15, 23, 42, 0.6)",
        backdropFilter: "blur(4px)",
        zIndex: 1050,
      }}
      onClick={onClose}
    >
      <div
        className="card shadow-lg border-0"
        style={{
          width: "90%",
          maxWidth: "500px",
          borderRadius: "16px",
          overflow: "hidden",
          background: "#ffffff",
          animation: "slideIn 0.3s cubic-bezier(0.16, 1, 0.3, 1)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div
          className="p-4 text-white d-flex align-items-center justify-content-between"
          style={{ backgroundColor: brandColor }}
        >
          <div className="d-flex align-items-center" style={{ gap: 12 }}>
            <i className={`${icon} fa-2x`} />
            <h5 className="mb-0 fw-bold">{title}</h5>
          </div>
          <button
            type="button"
            className="btn-close btn-close-white"
            onClick={onClose}
            aria-label="Close"
            style={{ filter: "brightness(0) invert(1)" }}
          />
        </div>

        {/* Modal Body */}
        <div className="p-4">
          <div
            className="alert alert-warning mb-4"
            style={{
              borderRadius: "10px",
              fontSize: "0.875rem",
              border: "1px dashed #ffd33d",
              backgroundColor: "#fffbeb",
              color: "#b45309",
            }}
          >
            <strong>Note for Developers:</strong>
            <div className="mt-1">
              To connect your real {type === "google" ? "Google Drive" : "Dropbox"} account, set the environment variables (e.g. <code>VITE_{type === "google" ? "GOOGLE_CLIENT_ID" : "DROPBOX_APP_KEY"}</code>) in your frontend configuration.
            </div>
          </div>

          <p className="text-muted small mb-3">Select files to import into your chat attachments:</p>

          <div className="d-flex flex-column gap-2 mb-4">
            {files.map((file) => {
              const isSelected = selectedIds.includes(file.id);
              return (
                <div
                  key={file.id}
                  onClick={() => toggleSelect(file.id)}
                  className="d-flex align-items-center justify-content-between p-3 border rounded-3"
                  style={{
                    cursor: "pointer",
                    borderColor: isSelected ? brandColor : "#e2e8f0",
                    backgroundColor: isSelected ? `${brandColor}0a` : "#ffffff",
                    transition: "all 0.2s ease",
                  }}
                >
                  <div className="d-flex align-items-center" style={{ gap: 12 }}>
                    <i
                      className={
                        file.type.includes("pdf")
                          ? "fal fa-file-pdf text-danger fa-lg"
                          : file.type.includes("image")
                          ? "fal fa-file-image text-primary fa-lg"
                          : "fal fa-file-alt text-secondary fa-lg"
                      }
                    />
                    <div>
                      <div className="fw-semibold text-dark small">{file.name}</div>
                      <div className="text-muted small" style={{ fontSize: "0.75rem" }}>
                        {file.size}
                      </div>
                    </div>
                  </div>
                  <div
                    className="d-flex align-items-center justify-content-center"
                    style={{
                      width: 22,
                      height: 22,
                      borderRadius: "50%",
                      border: `2px solid ${isSelected ? brandColor : "#cbd5e1"}`,
                      backgroundColor: isSelected ? brandColor : "transparent",
                      color: "#ffffff",
                      fontSize: "0.75rem",
                      transition: "all 0.2s ease",
                    }}
                  >
                    {isSelected && <i className="fas fa-check" />}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-4 py-3 bg-light d-flex justify-content-end" style={{ gap: 10 }}>
          <button type="button" className="btn btn-outline-secondary btn-sm px-3 rounded-pill" onClick={onClose}>
            Cancel
          </button>
          <button
            type="button"
            className="btn text-white btn-sm px-4 rounded-pill"
            style={{
              backgroundColor: brandColor,
              opacity: selectedIds.length === 0 ? 0.6 : 1,
              cursor: selectedIds.length === 0 ? "not-allowed" : "pointer",
            }}
            disabled={selectedIds.length === 0}
            onClick={handleImport}
          >
            Import Selected ({selectedIds.length})
          </button>
        </div>
      </div>

      <style>{`
        @keyframes slideIn {
          from {
            transform: scale(0.95) translateY(10px);
            opacity: 0;
          }
          to {
            transform: scale(1) translateY(0);
            opacity: 1;
          }
        }
      `}</style>
    </div>
  );
}
