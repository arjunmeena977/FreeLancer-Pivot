import { useState, useEffect, useCallback } from "react";

// Google API configuration from environment variables
const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || "";
const API_KEY = import.meta.env.VITE_GOOGLE_API_KEY || "";
const DROPBOX_APP_KEY = import.meta.env.VITE_DROPBOX_APP_KEY || "";

// Check if credentials are fully configured
const isGoogleConfigured = CLIENT_ID && CLIENT_ID !== "your_google_client_id" && API_KEY && API_KEY !== "your_google_api_key";
const isDropboxConfigured = DROPBOX_APP_KEY && DROPBOX_APP_KEY !== "your_dropbox_app_key";

export function useFilePicker({ onFilesSelected, onError }) {
  const [loading, setLoading] = useState(false);
  const [googleAuthToken, setGoogleAuthToken] = useState(null);
  const [isGapiLoaded, setIsGapiLoaded] = useState(false);
  const [isGsiLoaded, setIsGsiLoaded] = useState(false);
  const [isDropboxLoaded, setIsDropboxLoaded] = useState(false);
  const [showDemoModal, setShowDemoModal] = useState(false);
  const [demoType, setDemoType] = useState(null); // 'google' | 'dropbox'

  // 1. Load scripts dynamically
  useEffect(() => {
    // Load GAPI
    if (!window.gapi) {
      const gapiScript = document.createElement("script");
      gapiScript.src = "https://apis.google.com/js/api.js";
      gapiScript.async = true;
      gapiScript.defer = true;
      gapiScript.onload = () => {
        window.gapi.load("client:picker", () => {
          setIsGapiLoaded(true);
        });
      };
      gapiScript.onerror = () => onError?.("Failed to load Google API script.");
      document.body.appendChild(gapiScript);
    } else {
      setIsGapiLoaded(true);
    }

    // Load Google Identity Services (GSI)
    if (!window.google || !window.google.accounts) {
      const gsiScript = document.createElement("script");
      gsiScript.src = "https://accounts.google.com/gsi/client";
      gsiScript.async = true;
      gsiScript.defer = true;
      gsiScript.onload = () => {
        setIsGsiLoaded(true);
      };
      gsiScript.onerror = () => onError?.("Failed to load Google Sign-in script.");
      document.body.appendChild(gsiScript);
    } else {
      setIsGsiLoaded(true);
    }

    // Load Dropbox
    if (!window.Dropbox && isDropboxConfigured) {
      const dbxScript = document.createElement("script");
      dbxScript.src = "https://www.dropbox.com/static/api/2/dropins.js";
      dbxScript.id = "dropboxjs";
      dbxScript.setAttribute("data-app-key", DROPBOX_APP_KEY);
      dbxScript.async = true;
      dbxScript.onload = () => {
        setIsDropboxLoaded(true);
      };
      dbxScript.onerror = () => onError?.("Failed to load Dropbox script.");
      document.body.appendChild(dbxScript);
    } else if (window.Dropbox) {
      setIsDropboxLoaded(true);
    }
  }, [onError]);

  // 2. Fetch Drive file helper
  const fetchDriveFile = async (fileId, token) => {
    const response = await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch file: ${response.statusText}`);
    }

    return await response.blob();
  };

  // 3. Launch Google Picker dialog
  const launchGooglePicker = useCallback((token) => {
    try {
      const view = new window.google.picker.View(window.google.picker.ViewId.DOCS);
      
      const picker = new window.google.picker.PickerBuilder()
        .enableFeature(window.google.picker.Feature.MULTISELECT_ENABLED)
        .setOAuthToken(token)
        .addView(view)
        .setDeveloperKey(API_KEY)
        .setCallback(async (data) => {
          if (data.action === window.google.picker.Action.PICKED) {
            setLoading(true);
            const documents = data[window.google.picker.Response.DOCUMENTS];
            const downloadedFiles = [];

            for (const doc of documents) {
              const fileId = doc[window.google.picker.Document.ID];
              const fileName = doc[window.google.picker.Document.NAME];
              const mimeType = doc[window.google.picker.Document.MIME_TYPE];
              
              try {
                const blob = await fetchDriveFile(fileId, token);
                const fileObj = new File([blob], fileName, { type: mimeType });
                downloadedFiles.push(fileObj);
              } catch (err) {
                console.error("Error downloading file from Google Drive", err);
                onError?.(`Failed to download "${fileName}" from Google Drive.`);
              }
            }

            if (downloadedFiles.length > 0) {
              onFilesSelected(downloadedFiles);
            }
            setLoading(false);
          }
        })
        .build();

      picker.setVisible(true);
    } catch (err) {
      console.error("Error opening Google Picker", err);
      onError?.("Error opening Google Drive Picker.");
    }
  }, [onFilesSelected, onError]);

  // 4. Handle Google Authentication and Picker trigger
  const pickFromGoogleDrive = useCallback(() => {
    if (!isGoogleConfigured) {
      // Trigger Demo mode
      setDemoType("google");
      setShowDemoModal(true);
      return;
    }

    if (!isGapiLoaded || !isGsiLoaded) {
      onError?.("Google APIs are still loading. Please try again in a moment.");
      return;
    }

    // Reuse existing auth token if valid
    if (googleAuthToken) {
      launchGooglePicker(googleAuthToken);
      return;
    }

    setLoading(true);
    try {
      const tokenClient = window.google.accounts.oauth2.initTokenClient({
        client_id: CLIENT_ID,
        scope: "https://www.googleapis.com/auth/drive.readonly",
        callback: (tokenResponse) => {
          setLoading(false);
          if (tokenResponse.error) {
            onError?.("Google Drive authentication failed.");
            return;
          }
          setGoogleAuthToken(tokenResponse.access_token);
          launchGooglePicker(tokenResponse.access_token);
        },
      });

      tokenClient.requestAccessToken({ prompt: "consent" });
    } catch (err) {
      setLoading(false);
      onError?.("Failed to authenticate with Google Drive.");
      console.error(err);
    }
  }, [googleAuthToken, isGapiLoaded, isGsiLoaded, launchGooglePicker, onError]);

  // 5. Handle Dropbox Chooser trigger
  const pickFromDropbox = useCallback(() => {
    if (!isDropboxConfigured) {
      // Trigger Demo mode
      setDemoType("dropbox");
      setShowDemoModal(true);
      return;
    }

    if (!window.Dropbox) {
      onError?.("Dropbox script is loading. Please try again in a moment.");
      return;
    }

    try {
      window.Dropbox.choose({
        success: async (files) => {
          setLoading(true);
          const downloadedFiles = [];

          for (const file of files) {
            try {
              // Convert direct link to File object
              const response = await fetch(file.link);
              const blob = await response.blob();
              const fileObj = new File([blob], file.name, { type: blob.type || "application/octet-stream" });
              downloadedFiles.push(fileObj);
            } catch (err) {
              console.error("CORS block or error fetching from Dropbox. Attempting raw link fallback.", err);
              // Fallback: Create mock empty file containing the metadata link so it can still download
              const mockBlob = new Blob([`Dropbox link: ${file.link}`], { type: "text/plain" });
              const fileObj = new File([mockBlob], `${file.name}.txt`, { type: "text/plain" });
              downloadedFiles.push(fileObj);
            }
          }

          if (downloadedFiles.length > 0) {
            onFilesSelected(downloadedFiles);
          }
          setLoading(false);
        },
        cancel: () => {},
        linkType: "direct",
        multiselect: true,
      });
    } catch (err) {
      onError?.("Error launching Dropbox Chooser.");
      console.error(err);
    }
  }, [onFilesSelected, onError]);

  // 6. Demo action selection
  const handleSelectDemoFile = (demoFiles) => {
    const selected = demoFiles.map(
      (f) => new File([new Blob([f.content], { type: f.type })], f.name, { type: f.type })
    );
    onFilesSelected(selected);
    setShowDemoModal(false);
  };

  return {
    loading,
    pickFromGoogleDrive,
    pickFromDropbox,
    showDemoModal,
    setShowDemoModal,
    demoType,
    handleSelectDemoFile,
  };
}
