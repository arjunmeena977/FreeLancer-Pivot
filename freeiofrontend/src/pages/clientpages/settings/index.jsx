import React, { useState } from "react";
import ClientDashboardLayout from "@/components/dashboard/ClientDashboardLayout";
import MobileNavigation2 from "@/components/header/MobileNavigation2";
import MetaComponent from "@/components/common/MetaComponent";
import { useAuth } from "@/context/AuthContext";

const metadata = { title: "Freeio - Settings" };

export default function Settings() {
  const { switchAccountType } = useAuth();
  const [settings, setSettings] = useState({
    fullName: "John Doe",
    email: "john@example.com",
    phone: "+1 555 233 7788",
    emailNotifications: true,
    smsNotifications: false,
    appNotifications: true,
  });
  const [isSwitching, setIsSwitching] = useState(false);
  const [switchError, setSwitchError] = useState("");

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setSettings({
      ...settings,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  const saveSettings = () => {
    alert("Settings updated successfully!");
  };

  const handleSwitchToFreelancer = async () => {
    try {
      setIsSwitching(true);
      setSwitchError("");
      await switchAccountType("freelancer");
    } catch (error) {
      setSwitchError(error.message || "Failed to switch account type.");
    } finally {
      setIsSwitching(false);
    }
  };

  return (
    <>
      <MetaComponent meta={metadata} />
      <MobileNavigation2 />

      <ClientDashboardLayout>

        <div className="container-fluid py-4">

          {/* PAGE HEADER */}
          <h1 className="h3 mb-1">Account Settings</h1>
          <p className="text-muted mb-4">Manage your account details and notification preferences.</p>

          {/* ACCOUNT SETTINGS CARD */}
          <div className="card shadow-sm mb-4">
            <div className="card-body">

              <h5 className="mb-3">Profile Information</h5>

              <div className="row g-3">

                {/* Full Name */}
                <div className="col-md-6">
                  <label className="form-label">Full Name</label>
                  <input
                    type="text"
                    name="fullName"
                    className="form-control"
                    value={settings.fullName}
                    onChange={handleChange}
                  />
                </div>

                {/* Email */}
                <div className="col-md-6">
                  <label className="form-label">Email Address</label>
                  <input
                    type="email"
                    name="email"
                    className="form-control"
                    value={settings.email}
                    onChange={handleChange}
                  />
                </div>

                {/* Phone */}
                <div className="col-md-6">
                  <label className="form-label">Phone Number</label>
                  <input
                    type="text"
                    name="phone"
                    className="form-control"
                    value={settings.phone}
                    onChange={handleChange}
                  />
                </div>

              </div>

            </div>
          </div>

          {/* PASSWORD CARD */}
          <div className="card shadow-sm mb-4">
            <div className="card-body">

              <h5 className="mb-3">Change Password</h5>

              <div className="row g-3">

                <div className="col-md-4">
                  <label className="form-label">Current Password</label>
                  <input type="password" className="form-control" />
                </div>

                <div className="col-md-4">
                  <label className="form-label">New Password</label>
                  <input type="password" className="form-control" />
                </div>

                <div className="col-md-4">
                  <label className="form-label">Confirm New Password</label>
                  <input type="password" className="form-control" />
                </div>

              </div>

            </div>
          </div>

          {/* NOTIFICATION PREFERENCES CARD */}
          <div className="card shadow-sm mb-4">
            <div className="card-body">

              <h5 className="mb-3">Notification Preferences</h5>

              <div className="form-check form-switch mb-3">
                <input
                  className="form-check-input"
                  type="checkbox"
                  name="emailNotifications"
                  checked={settings.emailNotifications}
                  onChange={handleChange}
                />
                <label className="form-check-label">Email Notifications</label>
              </div>

              <div className="form-check form-switch mb-3">
                <input
                  className="form-check-input"
                  type="checkbox"
                  name="smsNotifications"
                  checked={settings.smsNotifications}
                  onChange={handleChange}
                />
                <label className="form-check-label">SMS Notifications</label>
              </div>

              <div className="form-check form-switch mb-3">
                <input
                  className="form-check-input"
                  type="checkbox"
                  name="appNotifications"
                  checked={settings.appNotifications}
                  onChange={handleChange}
                />
                <label className="form-check-label">App Notifications</label>
              </div>

            </div>
          </div>

          {/* ACCOUNT TYPE CARD */}
          <div className="card shadow-sm mb-4">
            <div className="card-body">
              <h5 className="mb-3">Account Type</h5>
              <p className="text-muted mb-3">
                Need to work as a freelancer? Switch your account type anytime.
              </p>

              {switchError && <div className="alert alert-danger py-2">{switchError}</div>}

              <button
                type="button"
                className="btn btn-outline-primary"
                onClick={handleSwitchToFreelancer}
                disabled={isSwitching}
              >
                {isSwitching ? "Switching..." : "Switch to Freelancer"}
              </button>
            </div>
          </div>

          {/* SAVE BUTTON */}
          <div className="text-end">
            <button className="btn btn-dark px-4" onClick={saveSettings}>
              Save Settings
            </button>
          </div>

        </div>

      </ClientDashboardLayout>
    </>
  );
}
