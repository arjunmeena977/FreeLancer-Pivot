import { useState, useRef } from "react";

/**
 * KYCSection
 * - Upload ID (front/back)
 * - Upload / Record verification video
 * - Show previews, statuses and simple client-side validation
 *
 * Replace `mockUploadFile` and `mockSubmitForVerification` with real API calls.
 */
export default function KYCSection() {
  const [idFront, setIdFront] = useState(null);
  const [idBack, setIdBack] = useState(null);
  const [videoFile, setVideoFile] = useState(null);
  const [status, setStatus] = useState("not_submitted"); // not_submitted | pending | verified | rejected
  const [notes, setNotes] = useState("");
  const [errors, setErrors] = useState({});
  const videoInputRef = useRef();

  // Simple client-side validators
  const validate = () => {
    const e = {};
    if (!idFront) e.idFront = "Please upload front side of your ID.";
    if (!idBack) e.idBack = "Please upload back side of your ID.";
    if (!videoFile) e.videoFile = "Please provide a verification video (or upload one).";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  // Mock uploader - replace with fetch/axios uploading to your backend or storage service
  const mockUploadFile = async (file) => {
    // Simulate network latency
    await new Promise((r) => setTimeout(r, 600));
    // Return a fake URL
    return `https://cdn.example.com/uploads/${encodeURIComponent(file.name)}`;
  };

  // Submit KYC to server (mock). On success set status to pending.
  const mockSubmitForVerification = async ({ idFrontUrl, idBackUrl, videoUrl }) => {
    await new Promise((r) => setTimeout(r, 900));
    // Example response could contain status and notes
    return { success: true, status: "pending", notes: "Verification queued." };
  };

  const handleFileChange = (setter) => (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    // Basic size/type checks
    if (file.size > 10 * 1024 * 1024) {
      setErrors((prev) => ({ ...prev, fileSize: "File must be under 10MB." }));
      return;
    }
    setter(Object.assign(file, { preview: URL.createObjectURL(file) }));
    setErrors((prev) => ({ ...prev, fileSize: null }));
  };

  const handleSubmit = async () => {
    setErrors({});
    if (!validate()) return;

    try {
      setStatus("uploading");
      // Upload files
      const idFrontUrl = await mockUploadFile(idFront);
      const idBackUrl = await mockUploadFile(idBack);
      const videoUrl = await mockUploadFile(videoFile);

      // Submit for verification
      const resp = await mockSubmitForVerification({ idFrontUrl, idBackUrl, videoUrl });

      if (resp.success) {
        setStatus(resp.status);
        setNotes(resp.notes || "");
      } else {
        setStatus("rejected");
        setNotes(resp.notes || "Verification failed. Please try again.");
      }
    } catch (err) {
      setStatus("not_submitted");
      setNotes("An error occurred while submitting. Try again later.");
      console.error(err);
    }
  };

  const statusBadge = {
    not_submitted: { text: "Not submitted", className: "badge bg-secondary" },
    uploading: { text: "Uploading...", className: "badge bg-info" },
    pending: { text: "Pending", className: "badge bg-warning text-dark" },
    verified: { text: "Verified", className: "badge bg-success" },
    rejected: { text: "Rejected", className: "badge bg-danger" }
  }[status];

  return (
    <div className="dashboard__content hover-bgc-color">
      <div className="row pb40">
        <div className="col-lg-12">
          <div className="dashboard_title_area d-flex align-items-center justify-content-between">
            <h2>KYC Verification</h2>
            <span className={statusBadge.className}>{statusBadge.text}</span>
          </div>
          {notes && <p className="text-muted mt-2">{notes}</p>}
        </div>
      </div>

      {/* Instructions */}
      <div className="row mb-4">
        <div className="col-lg-12">
          <div className="card p-3">
            <h5 className="mb-2">Instructions</h5>
            <ul className="mb-0">
              <li>Upload a clear photo of government-issued ID (front and back).</li>
              <li>Video verification: record yourself stating your full name & date — hold the ID next to your face.</li>
              <li>Allowed file types: JPG/PNG for ID, MP4/MOV for video. Max 10MB each.</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Uploads */}
      <div className="row g-4">
        <div className="col-lg-4">
          <div className="card p-3">
            <h6>ID — Front</h6>
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange(setIdFront)}
              aria-label="Upload front of ID"
            />
            {idFront?.preview && (
              <img src={idFront.preview} alt="ID front preview" className="img-fluid mt-3" style={{ maxHeight: 160 }} />
            )}
            {errors.idFront && <p className="text-danger mt-2">{errors.idFront}</p>}
          </div>
        </div>

        <div className="col-lg-4">
          <div className="card p-3">
            <h6>ID — Back</h6>
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange(setIdBack)}
              aria-label="Upload back of ID"
            />
            {idBack?.preview && (
              <img src={idBack.preview} alt="ID back preview" className="img-fluid mt-3" style={{ maxHeight: 160 }} />
            )}
            {errors.idBack && <p className="text-danger mt-2">{errors.idBack}</p>}
          </div>
        </div>

        <div className="col-lg-4">
          <div className="card p-3">
            <h6>Video Verification</h6>

            <div className="mb-2">
              <input
                type="file"
                accept="video/*"
                ref={videoInputRef}
                onChange={handleFileChange(setVideoFile)}
                aria-label="Upload verification video"
              />
            </div>

            <div className="d-grid gap-2">
              {/* If you want recording in-browser, integrate MediaRecorder and let user record — placeholder button */}
              <button
                type="button"
                className="btn btn-outline-primary"
                onClick={() => alert("Start recording flow not implemented — integrate MediaRecorder or native mobile recording.")}
              >
                Record Video (optional)
              </button>
            </div>

            {videoFile?.preview && (
              <video controls src={videoFile.preview} className="w-100 mt-3" style={{ maxHeight: 160 }} />
            )}
            {errors.videoFile && <p className="text-danger mt-2">{errors.videoFile}</p>}
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="row mt-4">
        <div className="col-lg-12 d-flex gap-2">
          <button className="btn btn-primary" onClick={handleSubmit}>
            Submit for Verification
          </button>

          <button
            className="btn btn-outline-secondary"
            onClick={() => {
              setIdFront(null);
              setIdBack(null);
              setVideoFile(null);
              setErrors({});
            }}
          >
            Reset
          </button>

          {status === "rejected" && (
            <button
              className="btn btn-warning"
              onClick={() => {
                // allow re-submit after changes
                setStatus("not_submitted");
                setNotes("");
              }}
            >
              Re-submit
            </button>
          )}
        </div>
      </div>

      {/* Minimal accessibility/UX notes */}
      <div className="row mt-3">
        <div className="col-lg-12">
          <small className="text-muted">
            Privacy: uploaded documents are used only for identity verification and will be handled per your privacy policy.
          </small>
        </div>
      </div>
    </div>
  );
}
