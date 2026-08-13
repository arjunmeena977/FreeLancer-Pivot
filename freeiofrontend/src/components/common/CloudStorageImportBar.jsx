import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import CloudDrivePickerModal from '@/components/common/CloudDrivePickerModal';

// Google Drive SVG Icon
function GoogleDriveIcon() {
  return (
    <svg width="22" height="20" viewBox="0 0 87.3 78" xmlns="http://www.w3.org/2000/svg">
      <path d="M6.6 66.85l3.85 6.65c.8 1.4 1.95 2.5 3.3 3.3l13.75-23.8H0c0 1.55.4 3.1 1.2 4.5l5.4 9.35z" fill="#0066da"/>
      <path d="M43.65 25L29.9 1.2c-1.35.8-2.5 1.9-3.3 3.3l-25.4 44A8.9 8.9 0 000 53h27.5L43.65 25z" fill="#00ac47"/>
      <path d="M73.55 76.8c1.35-.8 2.5-1.9 3.3-3.3l5.4-9.35c.8-1.4 1.2-2.95 1.2-4.5H55.95l6.5 11.25 11.1 5.9z" fill="#ea4335"/>
      <path d="M43.65 25L57.4 1.2C56.05.4 54.5 0 52.9 0H34.4c-1.6 0-3.15.4-4.5 1.2L43.65 25z" fill="#00832d"/>
      <path d="M55.95 53h31.35c0-1.55-.4-3.1-1.2-4.5l-25.4-44c-.8-1.4-1.95-2.5-3.3-3.3L43.65 25 55.95 53z" fill="#ffba00"/>
      <path d="M27.5 53L13.75 76.8c1.35.8 2.9 1.2 4.5 1.2h50.8c1.6 0 3.15-.4 4.5-1.2L57.5 53H27.5z" fill="#2684fc"/>
    </svg>
  );
}

// Dropbox SVG Icon
function DropboxIcon() {
  return (
    <svg width="22" height="20" viewBox="0 0 24 24" fill="#0061FF" xmlns="http://www.w3.org/2000/svg">
      <path d="M6 2L0 6L6 10L12 6L6 2Z" />
      <path d="M18 2L12 6L18 10L24 6L18 2Z" />
      <path d="M0 14L6 18L12 14L6 10L0 14Z" />
      <path d="M24 14L18 10L12 14L18 18L24 14Z" />
      <path d="M6 19.5L12 23.5L18 19.5L12 15.5L6 19.5Z" />
    </svg>
  );
}

// Microsoft OneDrive SVG Icon
function OneDriveIcon() {
  return (
    <svg width="24" height="18" viewBox="0 0 24 18" fill="#0078D4" xmlns="http://www.w3.org/2000/svg">
      <path d="M19.35 6.04C18.67 2.59 15.64 0 12 0 9.11 0 6.6 1.64 5.35 4.04 2.34 4.36 0 6.91 0 10c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96z" />
    </svg>
  );
}

export default function CloudStorageImportBar({ onFilesSelected }) {
  const { t } = useTranslation();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProvider, setSelectedProvider] = useState('google');

  const handleOpenPicker = (provider) => {
    setSelectedProvider(provider);
    setIsModalOpen(true);
  };

  return (
    <div className="cloud-storage-bar-wrapper mb-4">
      <style>{`
        .cloud-storage-container {
          background: #eefbf5;
          border: 1.5px dashed #7fd7b2;
          border-radius: 16px;
          padding: 16px 20px;
          text-align: center;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.02);
          transition: border-color 0.2s, background-color 0.2s;
        }
        .cloud-storage-container:hover {
          border-color: #4ade80;
          background: #e6f9f0;
        }
        .cloud-storage-title {
          font-size: 0.88rem;
          font-weight: 800;
          color: #1e293b;
          letter-spacing: 0.05em;
          text-transform: uppercase;
          margin-bottom: 12px;
        }
        .cloud-buttons-group {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 16px;
          flex-wrap: wrap;
        }
        .cloud-pill-btn {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          background: #e3f2fd;
          border: 1px solid #90caf9;
          border-radius: 12px;
          padding: 10px 24px;
          color: #1565c0;
          font-weight: 700;
          font-size: 0.95rem;
          cursor: pointer;
          transition: transform 0.2s, box-shadow 0.2s, background-color 0.2s;
          box-shadow: 0 2px 6px rgba(0, 112, 224, 0.08);
          outline: none;
        }
        .cloud-pill-btn:hover {
          transform: translateY(-2px);
          background: #d0e8fc;
          box-shadow: 0 4px 12px rgba(0, 112, 224, 0.16);
        }
        .cloud-pill-btn:active {
          transform: translateY(0);
        }
      `}</style>

      <div className="cloud-storage-container">
        <div className="cloud-storage-title">
          {t('cloudStorage.importHeader', 'OR IMPORT FROM CLOUD STORAGE')}
        </div>

        <div className="cloud-buttons-group">
          {/* Google Drive Button */}
          <button
            type="button"
            className="cloud-pill-btn"
            onClick={() => handleOpenPicker('google')}
          >
            <GoogleDriveIcon />
            <span>{t('cloudStorage.googleDrive', 'Google Drive')}</span>
          </button>

          {/* Dropbox Button */}
          <button
            type="button"
            className="cloud-pill-btn"
            onClick={() => handleOpenPicker('dropbox')}
          >
            <DropboxIcon />
            <span>{t('cloudStorage.dropbox', 'Dropbox')}</span>
          </button>

          {/* OneDrive Button */}
          <button
            type="button"
            className="cloud-pill-btn"
            onClick={() => handleOpenPicker('onedrive')}
          >
            <OneDriveIcon />
            <span>{t('cloudStorage.oneDrive', 'OneDrive')}</span>
          </button>
        </div>
      </div>

      {/* Cloud Drive Modal */}
      <CloudDrivePickerModal
        isOpen={isModalOpen}
        initialTab={selectedProvider}
        onClose={() => setIsModalOpen(false)}
        onFilesSelected={(files) => {
          if (onFilesSelected) onFilesSelected(files);
        }}
      />
    </div>
  );
}
