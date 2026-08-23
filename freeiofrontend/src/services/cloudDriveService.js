/**
 * Cloud Storage & Drive Integration Service
 * Supports Google Drive, Dropbox, Microsoft OneDrive SDK Pickers and Direct Link Parsers
 */

// Dynamic Script Loader Utility
export const loadScript = (src, id, attributes = {}) => {
  return new Promise((resolve, reject) => {
    const existing = document.getElementById(id);
    if (existing) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = src;
    script.id = id;
    script.async = true;
    script.defer = true;
    Object.keys(attributes).forEach((key) => {
      script.setAttribute(key, attributes[key]);
    });
    script.onload = () => resolve(true);
    script.onerror = (err) => reject(new Error(`Failed to load script: ${src}`));
    document.body.appendChild(script);
  });
};

/**
 * 1. GOOGLE DRIVE PICKER SERVICE
 */
export const initGoogleDrivePicker = async ({ clientId, apiKey, appId, onSelect, onError, onCancel }) => {
  if (!clientId || !apiKey) {
    throw new Error('Google Client ID and API Key are required. Please configure VITE_GOOGLE_CLIENT_ID and VITE_GOOGLE_API_KEY in .env');
  }

  try {
    await loadScript('https://apis.google.com/js/api.js', 'google-gapi-script');
    await loadScript('https://accounts.google.com/gsi/client', 'google-gis-script');

    if (!window.gapi || !window.google?.accounts?.oauth2) {
      throw new Error('Google API scripts not loaded properly.');
    }

    window.gapi.load('picker', () => {
      try {
        const tokenClient = window.google.accounts.oauth2.initTokenClient({
          client_id: clientId,
          scope: 'https://www.googleapis.com/auth/drive.readonly',
          callback: (response) => {
            if (response.error) {
              console.error('Google OAuth Error:', response);
              if (response.error === 'access_denied') {
                if (onCancel) onCancel();
              } else {
                if (onError) onError(response.error);
              }
              return;
            }
            createGooglePicker(response.access_token);
          },
          error_callback: (err) => {
            console.error('Google Token Client Error:', err);
            if (onCancel) onCancel();
          },
        });
        tokenClient.requestAccessToken({ prompt: 'consent' });
      } catch (clientErr) {
        console.error('Error initiating Google token client:', clientErr);
        if (onError) onError(clientErr.message);
      }
    });

    const createGooglePicker = (accessToken) => {
      try {
        const view = new window.google.picker.DocsView(window.google.picker.ViewId.DOCS)
          .setMimeTypes('image/png,image/jpeg,image/webp,application/pdf,application/zip,application/vnd.openxmlformats-officedocument.wordprocessingml.document')
          .setIncludeFolders(true);

        const picker = new window.google.picker.PickerBuilder()
          .enableFeature(window.google.picker.Feature.NAV_HIDDEN)
          .enableFeature(window.google.picker.Feature.MULTISELECT_ENABLED)
          .setAppId(appId || '')
          .setOAuthToken(accessToken)
          .addView(view)
          .addView(new window.google.picker.DocsUploadView())
          .setDeveloperKey(apiKey)
          .setCallback((data) => {
            if (data.action === window.google.picker.Action.PICKED) {
              const files = data.docs.map((doc) => ({
                id: doc.id,
                name: doc.name,
                url: doc.url,
                downloadUrl: `https://drive.google.com/uc?export=download&id=${doc.id}`,
                size: doc.sizeBytes || 0,
                mimeType: doc.mimeType || 'application/octet-stream',
                provider: 'google-drive',
                iconUrl: doc.iconUrl,
              }));
              if (onSelect) onSelect(files);
            } else if (data.action === window.google.picker.Action.CANCEL) {
              if (onCancel) onCancel();
            }
          })
          .build();

        picker.setVisible(true);
      } catch (pickerErr) {
        console.error('Error building Google Picker:', pickerErr);
        if (onError) onError(pickerErr.message);
      }
    };
  } catch (err) {
    console.error('Google Drive Initialization failed:', err);
    if (onError) onError(err.message);
  }
};

/**
 * 2. DROPBOX CHOOSER SERVICE
 */
export const openDropboxChooser = async ({ appKey, onSelect, onError, onCancel, multiselect = true }) => {
  if (!appKey) {
    throw new Error('Dropbox App Key is required. Please set VITE_DROPBOX_APP_KEY in .env');
  }

  try {
    if (!window.Dropbox) {
      await loadScript('https://www.dropbox.com/static/api/2/dropins.js', 'dropboxjs', {
        'data-app-key': appKey,
      });
    }

    if (!window.Dropbox || !window.Dropbox.choose) {
      throw new Error('Dropbox Chooser SDK unavailable.');
    }

    window.Dropbox.choose({
      success: (files) => {
        const formatted = files.map((file) => ({
          id: file.id || file.link,
          name: file.name,
          url: file.link,
          downloadUrl: file.link.replace('dl=0', 'dl=1'),
          size: file.bytes || 0,
          mimeType: getMimeTypeFromFilename(file.name),
          provider: 'dropbox',
          thumbnailUrl: file.thumbnailLink,
        }));
        if (onSelect) onSelect(formatted);
      },
      cancel: () => {
        console.log('Dropbox chooser closed');
        if (onCancel) onCancel();
      },
      linkType: 'preview', // 'preview' or 'direct'
      multiselect: multiselect,
      folderselect: false,
    });
  } catch (err) {
    console.error('Dropbox chooser failed:', err);
    if (onError) onError(err.message);
  }
};

/**
 * 3. MICROSOFT ONEDRIVE PICKER SERVICE
 */
export const openOneDrivePicker = async ({ clientId, onSelect, onError, onCancel, multiselect = true }) => {
  if (!clientId) {
    throw new Error('OneDrive Client ID is required. Please set VITE_ONEDRIVE_CLIENT_ID in .env');
  }

  try {
    await loadScript('https://js.live.net/v7.2/OneDrive.js', 'onedrive-js-sdk');

    if (!window.OneDrive) {
      throw new Error('OneDrive SDK failed to load.');
    }

    const odOptions = {
      clientId: clientId,
      action: 'download', // 'download' or 'share'
      multiSelect: multiselect,
      openInNewWindow: true,
      success: (files) => {
        const formatted = (files.value || []).map((file) => ({
          id: file.id,
          name: file.name,
          url: file['@microsoft.graph.downloadUrl'] || file.webUrl,
          downloadUrl: file['@microsoft.graph.downloadUrl'] || file.webUrl,
          size: file.size || 0,
          mimeType: getMimeTypeFromFilename(file.name),
          provider: 'onedrive',
        }));
        if (onSelect) onSelect(formatted);
      },
      cancel: () => {
        console.log('OneDrive picker cancelled');
        if (onCancel) onCancel();
      },
      error: (error) => {
        console.error('OneDrive picker error:', error);
        if (onError) onError(error);
      },
    };

    window.OneDrive.open(odOptions);
  } catch (err) {
    console.error('OneDrive picker failed:', err);
    if (onError) onError(err.message);
  }
};

/**
 * 4. SMART DIRECT LINK PARSER (Google Drive, Dropbox, OneDrive, Direct URLs)
 */
export const parseCloudDriveLink = (rawUrl) => {
  if (!rawUrl || typeof rawUrl !== 'string') return null;
  const url = rawUrl.trim();

  // Google Drive Link Detection
  if (url.includes('drive.google.com') || url.includes('docs.google.com')) {
    let fileId = null;
    const fileIdMatch = url.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
    if (fileIdMatch) {
      fileId = fileIdMatch[1];
    } else {
      const idParamMatch = url.match(/id=([a-zA-Z0-9_-]+)/);
      if (idParamMatch) fileId = idParamMatch[1];
    }

    const nameFromUrl = url.split('/').pop().split('?')[0] || 'Google Drive File';

    return {
      id: fileId || url,
      name: fileId ? `Google_Drive_File_${fileId.substring(0, 6)}` : nameFromUrl,
      url: url,
      downloadUrl: fileId ? `https://drive.google.com/uc?export=download&id=${fileId}` : url,
      provider: 'google-drive',
      isParsed: true,
    };
  }

  // Dropbox Link Detection
  if (url.includes('dropbox.com')) {
    let directUrl = url.replace('www.dropbox.com', 'dl.dropboxusercontent.com');
    if (directUrl.includes('?dl=0')) {
      directUrl = directUrl.replace('?dl=0', '?dl=1');
    }
    const name = url.split('/').pop().split('?')[0] || 'Dropbox File';

    return {
      id: url,
      name: decodeURIComponent(name),
      url: url,
      downloadUrl: directUrl,
      provider: 'dropbox',
      isParsed: true,
    };
  }

  // OneDrive Link Detection
  if (url.includes('1drv.ms') || url.includes('onedrive.live.com') || url.includes('sharepoint.com')) {
    const name = url.split('/').pop().split('?')[0] || 'OneDrive File';
    return {
      id: url,
      name: decodeURIComponent(name),
      url: url,
      downloadUrl: url, // Standard preview URL
      provider: 'onedrive',
      isParsed: true,
    };
  }

  // Fallback / Direct File Link
  const name = url.split('/').pop().split('?')[0] || 'Cloud File';
  return {
    id: url,
    name: decodeURIComponent(name),
    url: url,
    downloadUrl: url,
    provider: 'external-link',
    isParsed: true,
  };
};

// Helper to estimate MIME type from extension
const getMimeTypeFromFilename = (filename) => {
  if (!filename || typeof filename !== 'string') return 'application/octet-stream';
  const ext = filename.split('.').pop().toLowerCase();
  const map = {
    pdf: 'application/pdf',
    png: 'image/png',
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
    webp: 'image/webp',
    doc: 'application/msword',
    docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    zip: 'application/zip',
  };
  return map[ext] || 'application/octet-stream';
};
