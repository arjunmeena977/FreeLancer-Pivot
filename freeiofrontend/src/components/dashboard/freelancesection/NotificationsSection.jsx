import { useState, useEffect } from "react";

const NOTIFICATION_SETTINGS = [
  {
    id: "email_messages",
    category: "Email Notifications",
    label: "New Messages",
    description: "Receive email notifications when you get new messages",
    defaultValue: true
  },
  {
    id: "email_proposals",
    category: "Email Notifications",
    label: "Proposal Updates",
    description: "Get notified about proposal status changes",
    defaultValue: true
  },
  {
    id: "email_payments",
    category: "Email Notifications",
    label: "Payment Notifications",
    description: "Receive notifications for payment activities",
    defaultValue: true
  },
  {
    id: "email_projects",
    category: "Email Notifications",
    label: "Project Updates",
    description: "Get updates about your projects",
    defaultValue: true
  },
  {
    id: "email_reviews",
    category: "Email Notifications",
    label: "Reviews & Ratings",
    description: "Receive notifications when someone leaves a review",
    defaultValue: true
  },
  {
    id: "email_promotions",
    category: "Email Notifications",
    label: "Promotions & Marketing",
    description: "Receive promotional emails and special offers",
    defaultValue: false
  },
  {
    id: "push_messages",
    category: "Push Notifications",
    label: "New Messages",
    description: "Get push notifications for new messages",
    defaultValue: true
  },
  {
    id: "push_proposals",
    category: "Push Notifications",
    label: "Proposal Alerts",
    description: "Instant alerts for proposal updates",
    defaultValue: false
  },
  {
    id: "push_deadlines",
    category: "Push Notifications",
    label: "Deadline Reminders",
    description: "Receive reminders for upcoming deadlines",
    defaultValue: true
  },
  {
    id: "account_security",
    category: "Account Activity",
    label: "Security Alerts",
    description: "Notify about login attempts and security events",
    defaultValue: true
  },
  {
    id: "account_profile",
    category: "Account Activity",
    label: "Profile Views",
    description: "Get notified when someone views your profile",
    defaultValue: false
  },
  {
    id: "account_updates",
    category: "Account Activity",
    label: "Platform Updates",
    description: "Receive notifications about platform updates and features",
    defaultValue: true
  }
];

export default function NotificationsSection() {
  const [settings, setSettings] = useState({});
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });
  const [activeCategory, setActiveCategory] = useState("All");

  useEffect(() => {
    // Load saved settings from localStorage or API
    const savedSettings = localStorage.getItem("notificationSettings");
    if (savedSettings) {
      setSettings(JSON.parse(savedSettings));
    } else {
      // Initialize with default values
      const defaults = {};
      NOTIFICATION_SETTINGS.forEach(setting => {
        defaults[setting.id] = setting.defaultValue;
      });
      setSettings(defaults);
    }
  }, []);

  const handleToggle = (settingId) => {
    setSettings(prev => ({
      ...prev,
      [settingId]: !prev[settingId]
    }));
  };

  const handleSaveSettings = async () => {
    try {
      setIsSaving(true);
      setMessage({ type: "", text: "" });

      // Save to localStorage (replace with API call)
      localStorage.setItem("notificationSettings", JSON.stringify(settings));

      // Optionally save to backend
      /*
      const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/user/notifications`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${localStorage.getItem("token")}`
        },
        body: JSON.stringify(settings)
      });

      if (!response.ok) throw new Error("Failed to save settings");
      */

      setMessage({ type: "success", text: "Notification settings saved successfully!" });
      setTimeout(() => setMessage({ type: "", text: "" }), 3000);
    } catch (error) {
      setMessage({ type: "error", text: error.message || "Failed to save settings" });
    } finally {
      setIsSaving(false);
    }
  };

  const handleResetToDefaults = () => {
    const defaults = {};
    NOTIFICATION_SETTINGS.forEach(setting => {
      defaults[setting.id] = setting.defaultValue;
    });
    setSettings(defaults);
    setMessage({ type: "success", text: "Reset to default settings" });
    setTimeout(() => setMessage({ type: "", text: "" }), 3000);
  };

  const categories = ["All", ...new Set(NOTIFICATION_SETTINGS.map(s => s.category))];
  const filteredSettings = activeCategory === "All" 
    ? NOTIFICATION_SETTINGS 
    : NOTIFICATION_SETTINGS.filter(s => s.category === activeCategory);

  return (
    <div className="dashboard__content hover-bgc-color">
      <div className="row pb40">
        <div className="col-lg-12">
          <div className="dashboard_title_area">
            <h2>Notification Settings</h2>
            <p className="text">Manage your notification preferences</p>
          </div>
        </div>
      </div>

      {message.text && (
        <div className={`alert alert-${message.type === "success" ? "success" : "danger"} mb20`}>
          {message.text}
        </div>
      )}

      <div className="row">
        <div className="col-xl-12">
          <div className="ps-widget bgc-white bdrs4 p30 mb30 overflow-hidden position-relative">
            {/* Category Filter */}
            <div className="mb30">
              <div className="d-flex flex-wrap gap-2">
                {categories.map(cat => (
                  <button
                    key={cat}
                    className={`btn btn-sm ${activeCategory === cat ? 'btn-thm' : 'btn-outline-primary'}`}
                    onClick={() => setActiveCategory(cat)}
                    style={{ borderRadius: '20px' }}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Notification Settings List */}
            <div className="row">
              {Object.entries(
                filteredSettings.reduce((acc, setting) => {
                  if (!acc[setting.category]) acc[setting.category] = [];
                  acc[setting.category].push(setting);
                  return acc;
                }, {})
              ).map(([category, categorySettings]) => (
                <div key={category} className="col-12 mb30">
                  <div className="bdrb1 pb15 mb20">
                    <h5 className="list-title">{category}</h5>
                  </div>
                  {categorySettings.map(setting => (
                    <div key={setting.id} className="notification-item mb20">
                      <div className="d-flex justify-content-between align-items-start">
                        <div className="flex-grow-1 pe-3">
                          <h6 className="mb5">{setting.label}</h6>
                          <p className="text fz14 mb-0">{setting.description}</p>
                        </div>
                        <div className="form-check form-switch">
                          <input
                            className="form-check-input"
                            type="checkbox"
                            role="switch"
                            id={setting.id}
                            checked={!!settings[setting.id]}
                            onChange={() => handleToggle(setting.id)}
                            style={{
                              width: '50px',
                              height: '25px',
                              cursor: 'pointer',
                              backgroundColor: settings[setting.id] ? '#1d78d3' : '#6c757d'
                            }}
                          />
                        </div>
                      </div>
                      <hr className="mt20" />
                    </div>
                  ))}
                </div>
              ))}
            </div>

            {/* Action Buttons */}
            <div className="d-flex gap-3 flex-wrap">
              <button
                className="ud-btn btn-thm"
                type="button"
                onClick={handleSaveSettings}
                disabled={isSaving}
              >
                {isSaving ? "Saving..." : "Save Settings"}
                <i className="fal fa-arrow-right-long"></i>
              </button>
              <button
                className="ud-btn btn-white"
                type="button"
                onClick={handleResetToDefaults}
              >
                Reset to Defaults
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
