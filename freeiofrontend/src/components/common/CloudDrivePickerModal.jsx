import { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import {
  initGoogleDrivePicker,
  openDropboxChooser,
  openOneDrivePicker,
  parseCloudDriveLink,
} from '@/services/cloudDriveService';

export default function CloudDrivePickerModal({ isOpen, onClose, onFilesSelected, initialTab = 'google' }) {
  const [activeTab, setActiveTab] = useState(initialTab); // 'google' | 'dropbox' | 'onedrive' | 'direct'
  const [directUrl, setDirectUrl] = useState('');
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [errorMsg, setErrorMsg] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      if (initialTab) {
        setActiveTab(initialTab);
      }
      setLoading(false);
      setErrorMsg(null);
    }
  }, [initialTab, isOpen]);

  // Safety cleanup: Reset loading state when tab switches
  const handleTabChange = (newTab) => {
    setActiveTab(newTab);
    setLoading(false);
    setErrorMsg(null);
  };

  if (!isOpen) return null;

  // Read environment keys
  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';
  const googleApiKey = import.meta.env.VITE_GOOGLE_API_KEY || '';
  const googleAppId = import.meta.env.VITE_GOOGLE_APP_ID || '';
  const dropboxAppKey = import.meta.env.VITE_DROPBOX_APP_KEY || '';
  const onedriveClientId = import.meta.env.VITE_ONEDRIVE_CLIENT_ID || '';

  const isGoogleConfigured = Boolean(googleClientId && googleApiKey);
  const isDropboxConfigured = Boolean(dropboxAppKey);
  const isOneDriveConfigured = Boolean(onedriveClientId);

  const handleGoogleSelect = async () => {
    setErrorMsg(null);
    if (!isGoogleConfigured) {
      setErrorMsg('Google Drive credentials (VITE_GOOGLE_CLIENT_ID & VITE_GOOGLE_API_KEY) are missing in .env. You can use the Direct Link tab below to import Google Drive files!');
      return;
    }

    try {
      setLoading(true);
      await initGoogleDrivePicker({
        clientId: googleClientId,
        apiKey: googleApiKey,
        appId: googleAppId,
        onSelect: (files) => {
          setSelectedFiles((prev) => [...prev, ...files]);
          setLoading(false);
        },
        onError: (err) => {
          setErrorMsg(typeof err === 'string' ? err : 'Google Drive selection failed');
          setLoading(false);
        },
        onCancel: () => {
          setLoading(false);
        },
      });
    } catch (err) {
      setErrorMsg(err.message);
      setLoading(false);
    }
  };

  const handleDropboxSelect = async () => {
    setErrorMsg(null);
    if (!isDropboxConfigured) {
      setErrorMsg('Dropbox App Key (VITE_DROPBOX_APP_KEY) is missing in .env. You can use the Direct Link tab below to import Dropbox files!');
      return;
    }

    try {
      setLoading(true);
      await openDropboxChooser({
        appKey: dropboxAppKey,
        onSelect: (files) => {
          setSelectedFiles((prev) => [...prev, ...files]);
          setLoading(false);
        },
        onError: (err) => {
          setErrorMsg(typeof err === 'string' ? err : 'Dropbox selection failed');
          setLoading(false);
        },
        onCancel: () => {
          setLoading(false);
        },
      });
    } catch (err) {
      setErrorMsg(err.message);
      setLoading(false);
    }
  };

  const handleOneDriveSelect = async () => {
    setErrorMsg(null);
    if (!isOneDriveConfigured) {
      setErrorMsg('OneDrive Client ID (VITE_ONEDRIVE_CLIENT_ID) is missing in .env. You can use the Direct Link tab below to import OneDrive files!');
      return;
    }

    try {
      setLoading(true);
      await openOneDrivePicker({
        clientId: onedriveClientId,
        onSelect: (files) => {
          setSelectedFiles((prev) => [...prev, ...files]);
          setLoading(false);
        },
        onError: (err) => {
          setErrorMsg(typeof err === 'string' ? err : err?.message || 'OneDrive Picker failed to open');
          setLoading(false);
        },
        onCancel: () => {
          setLoading(false);
        },
      });
    } catch (err) {
      setErrorMsg(err.message);
      setLoading(false);
    }
  };

  const handleDirectLinkSubmit = (e) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!directUrl.trim()) return;

    const parsed = parseCloudDriveLink(directUrl);
    if (parsed) {
      setSelectedFiles((prev) => [...prev, parsed]);
      setDirectUrl('');
    } else {
      setErrorMsg('Invalid URL provided.');
    }
  };

  const removeFile = (index) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleConfirm = () => {
    if (onFilesSelected && selectedFiles.length > 0) {
      onFilesSelected(selectedFiles);
    }
    setSelectedFiles([]);
    setLoading(false);
    onClose();
  };

  const handleModalClose = () => {
    setLoading(false);
    setErrorMsg(null);
    onClose();
  };

  return (
    <div
      className="modal fade show d-block"
      tabIndex="-1"
      style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)', zIndex: 1060 }}
    >
      <div className="modal-dialog modal-dialog-centered modal-lg">
        <div className="modal-content border-0 shadow-lg" style={{ borderRadius: 12 }}>
          {/* Header */}
          <div className="modal-header border-bottom px-4 py-3">
            <h5 className="modal-title fw-bold d-flex align-items-center gap-2">
              <span>☁️</span> Select Files from Cloud Drive
            </h5>
            <button type="button" className="btn-close" onClick={handleModalClose}></button>
          </div>

          {/* Body */}
          <div className="modal-body p-4">
            {/* Error Banner */}
            {errorMsg && (
              <div className="alert alert-warning alert-dismissible fade show mb-4" role="alert" style={{ fontSize: '0.88rem' }}>
                <strong>Note:</strong> {errorMsg}
                <button type="button" className="btn-close" onClick={() => setErrorMsg(null)}></button>
              </div>
            )}

            {/* Cloud Provider Tabs */}
            <ul className="nav nav-pills nav-fill mb-4 p-1 bg-light rounded-3">
              <li className="nav-item">
                <button
                  type="button"
                  className={`nav-link border-0 fw-semibold d-flex align-items-center justify-content-center gap-2 ${activeTab === 'google' ? 'active bg-white text-primary shadow-sm' : 'text-secondary'}`}
                  onClick={() => handleTabChange('google')}
                  style={{ borderRadius: 8, padding: '10px 16px' }}
                >
                  <span style={{ fontSize: '1.1rem' }}>📁</span> Google Drive
                  {isGoogleConfigured ? (
                    <span className="badge bg-success" style={{ fontSize: '0.65rem' }}>Ready</span>
                  ) : (
                    <span className="badge bg-secondary" style={{ fontSize: '0.65rem' }}>Link Only</span>
                  )}
                </button>
              </li>
              <li className="nav-item">
                <button
                  type="button"
                  className={`nav-link border-0 fw-semibold d-flex align-items-center justify-content-center gap-2 ${activeTab === 'dropbox' ? 'active bg-white text-primary shadow-sm' : 'text-secondary'}`}
                  onClick={() => handleTabChange('dropbox')}
                  style={{ borderRadius: 8, padding: '10px 16px' }}
                >
                  <span style={{ fontSize: '1.1rem' }}>📦</span> Dropbox
                  {isDropboxConfigured ? (
                    <span className="badge bg-success" style={{ fontSize: '0.65rem' }}>Ready</span>
                  ) : (
                    <span className="badge bg-secondary" style={{ fontSize: '0.65rem' }}>Link Only</span>
                  )}
                </button>
              </li>
              <li className="nav-item">
                <button
                  type="button"
                  className={`nav-link border-0 fw-semibold d-flex align-items-center justify-content-center gap-2 ${activeTab === 'onedrive' ? 'active bg-white text-primary shadow-sm' : 'text-secondary'}`}
                  onClick={() => handleTabChange('onedrive')}
                  style={{ borderRadius: 8, padding: '10px 16px' }}
                >
                  <span style={{ fontSize: '1.1rem' }}>☁️</span> OneDrive
                  {isOneDriveConfigured ? (
                    <span className="badge bg-success" style={{ fontSize: '0.65rem' }}>Ready</span>
                  ) : (
                    <span className="badge bg-secondary" style={{ fontSize: '0.65rem' }}>Link Only</span>
                  )}
                </button>
              </li>
              <li className="nav-item">
                <button
                  type="button"
                  className={`nav-link border-0 fw-semibold d-flex align-items-center justify-content-center gap-2 ${activeTab === 'direct' ? 'active bg-white text-primary shadow-sm' : 'text-secondary'}`}
                  onClick={() => handleTabChange('direct')}
                  style={{ borderRadius: 8, padding: '10px 16px' }}
                >
                  <span style={{ fontSize: '1.1rem' }}>🔗</span> Direct Link
                  <span className="badge bg-primary" style={{ fontSize: '0.65rem' }}>Instant</span>
                </button>
              </li>
            </ul>

            {/* Tab Contents */}
            {activeTab === 'google' && (
              <div className="text-center py-4 px-3 border rounded-3 bg-white">
                <div style={{ fontSize: '2.5rem' }} className="mb-2">📁</div>
                <h5 className="fw-bold mb-2">Connect Google Drive</h5>
                <p className="text-muted mb-4" style={{ fontSize: '0.88rem', maxWidth: 460, margin: '0 auto' }}>
                  Browse and pick files directly from your Google Drive storage.
                </p>
                <button
                  type="button"
                  className="btn btn-primary px-4 py-2 fw-semibold"
                  onClick={handleGoogleSelect}
                  disabled={loading}
                  style={{ borderRadius: 8 }}
                >
                  {loading ? 'Opening Google Drive...' : 'Open Google Drive Picker'}
                </button>

                {!isGoogleConfigured && (
                  <div className="mt-4 p-3 bg-light rounded text-start" style={{ fontSize: '0.8rem' }}>
                    <div className="fw-bold text-dark mb-1">💡 Developer Credentials Required:</div>
                    Set <code>VITE_GOOGLE_CLIENT_ID</code> and <code>VITE_GOOGLE_API_KEY</code> in <code>.env</code> to open the native picker, or use the <strong>Direct Link</strong> tab to paste shared file URLs!
                  </div>
                )}
              </div>
            )}

            {activeTab === 'dropbox' && (
              <div className="text-center py-4 px-3 border rounded-3 bg-white">
                <div style={{ fontSize: '2.5rem' }} className="mb-2">📦</div>
                <h5 className="fw-bold mb-2">Connect Dropbox</h5>
                <p className="text-muted mb-4" style={{ fontSize: '0.88rem', maxWidth: 460, margin: '0 auto' }}>
                  Select documents, images, and archives straight from your Dropbox account.
                </p>
                <button
                  type="button"
                  className="btn btn-primary px-4 py-2 fw-semibold"
                  onClick={handleDropboxSelect}
                  disabled={loading}
                  style={{ borderRadius: 8, backgroundColor: '#0061FF', borderColor: '#0061FF' }}
                >
                  {loading ? 'Opening Dropbox...' : 'Open Dropbox Chooser'}
                </button>

                {!isDropboxConfigured && (
                  <div className="mt-4 p-3 bg-light rounded text-start" style={{ fontSize: '0.8rem' }}>
                    <div className="fw-bold text-dark mb-1">💡 Developer Credentials Required:</div>
                    Set <code>VITE_DROPBOX_APP_KEY</code> in <code>.env</code> to enable native Dropbox Chooser, or use the <strong>Direct Link</strong> tab to paste shared links!
                  </div>
                )}
              </div>
            )}

            {activeTab === 'onedrive' && (
              <div className="text-center py-4 px-3 border rounded-3 bg-white">
                <div style={{ fontSize: '2.5rem' }} className="mb-2">☁️</div>
                <h5 className="fw-bold mb-2">Connect Microsoft OneDrive</h5>
                <p className="text-muted mb-4" style={{ fontSize: '0.88rem', maxWidth: 460, margin: '0 auto' }}>
                  Pick files directly from your OneDrive or SharePoint cloud folders.
                </p>
                <button
                  type="button"
                  className="btn btn-primary px-4 py-2 fw-semibold"
                  onClick={handleOneDriveSelect}
                  disabled={loading}
                  style={{ borderRadius: 8, backgroundColor: '#0078D4', borderColor: '#0078D4' }}
                >
                  {loading ? 'Opening OneDrive...' : 'Open OneDrive Picker'}
                </button>

                {!isOneDriveConfigured && (
                  <div className="mt-4 p-3 bg-light rounded text-start" style={{ fontSize: '0.8rem' }}>
                    <div className="fw-bold text-dark mb-1">💡 Developer Credentials Required:</div>
                    Set <code>VITE_ONEDRIVE_CLIENT_ID</code> in <code>.env</code> to enable OneDrive SDK, or use the <strong>Direct Link</strong> tab below!
                  </div>
                )}
              </div>
            )}

            {activeTab === 'direct' && (
              <div className="p-3 border rounded-3 bg-white">
                <h6 className="fw-bold mb-2">Paste Cloud Shared Link</h6>
                <p className="text-muted mb-3" style={{ fontSize: '0.85rem' }}>
                  Paste any public/shared URL from Google Drive, Dropbox, or OneDrive. It will automatically convert to a direct downloadable attachment!
                </p>

                <form onSubmit={handleDirectLinkSubmit}>
                  <div className="input-group mb-3">
                    <input
                      type="url"
                      className="form-control"
                      placeholder="https://drive.google.com/file/d/... or https://www.dropbox.com/s/..."
                      value={directUrl}
                      onChange={(e) => setDirectUrl(e.target.value)}
                      required
                    />
                    <button className="btn btn-primary fw-semibold" type="submit">
                      Add File
                    </button>
                  </div>
                </form>

                <small className="text-muted d-block" style={{ fontSize: '0.78rem' }}>
                  Supported: Google Drive shared links, Dropbox share links, OneDrive view links, and direct file download URLs.
                </small>
              </div>
            )}

            {/* Selected Files List */}
            {selectedFiles.length > 0 && (
              <div className="mt-4 border-top pt-3">
                <h6 className="fw-bold mb-2" style={{ fontSize: '0.9rem' }}>Selected Cloud Files ({selectedFiles.length}):</h6>
                <div className="d-flex flex-column gap-2" style={{ maxHeight: 180, overflowY: 'auto' }}>
                  {selectedFiles.map((file, idx) => (
                    <div
                      key={idx}
                      className="d-flex align-items-center justify-content-between p-2 px-3 border rounded bg-light"
                    >
                      <div className="d-flex align-items-center gap-2 overflow-hidden">
                        <span>
                          {file.provider === 'google-drive' ? '📁' : file.provider === 'dropbox' ? '📦' : '☁️'}
                        </span>
                        <span className="text-truncate fw-semibold" style={{ maxWidth: 380, fontSize: '0.88rem' }}>
                          {file.name}
                        </span>
                        <span className="badge bg-secondary" style={{ fontSize: '0.7rem' }}>
                          {file.provider}
                        </span>
                      </div>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger border-0"
                        onClick={() => removeFile(idx)}
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="modal-footer border-top px-4 py-3">
            <button type="button" className="btn btn-light" onClick={handleModalClose}>
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-primary px-4 fw-semibold"
              disabled={selectedFiles.length === 0}
              onClick={handleConfirm}
            >
              Attach Selected Files ({selectedFiles.length})
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

CloudDrivePickerModal.propTypes = {
  isOpen: PropTypes.bool,
  onClose: PropTypes.func,
  onFilesSelected: PropTypes.func,
  initialTab: PropTypes.string,
};
