import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";

export default function AccountSettingsSection() {
  const { user, switchAccountType } = useAuth();
  const [isSwitching, setIsSwitching] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });
  
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    bio: "",
    address: "",
    city: "",
    state: "",
    zipCode: "",
    country: "",
    website: "",
    linkedin: "",
    twitter: "",
    github: ""
  });

  useEffect(() => {
    if (user) {
      setFormData({
        firstName: user.first_name || "",
        lastName: user.last_name || "",
        email: user.email || "",
        phone: user.phone || "",
        bio: user.bio || "",
        address: user.address || "",
        city: user.city || "",
        state: user.state || "",
        zipCode: user.zip_code || "",
        country: user.country || "",
        website: user.website || "",
        linkedin: user.linkedin || "",
        twitter: user.twitter || "",
        github: user.github || ""
      });
    }
  }, [user]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSaveSettings = async () => {
    try {
      setIsSaving(true);
      setMessage({ type: "", text: "" });

      const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/user/profile`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${localStorage.getItem("token")}`
        },
        body: JSON.stringify({
          first_name: formData.firstName,
          last_name: formData.lastName,
          phone: formData.phone,
          bio: formData.bio,
          address: formData.address,
          city: formData.city,
          state: formData.state,
          zip_code: formData.zipCode,
          country: formData.country,
          website: formData.website,
          linkedin: formData.linkedin,
          twitter: formData.twitter,
          github: formData.github
        })
      });

      if (response.ok) {
        setMessage({ type: "success", text: "Settings saved successfully!" });
        setTimeout(() => setMessage({ type: "", text: "" }), 3000);
      } else {
        setMessage({ type: "error", text: "Failed to save settings" });
      }
    } catch (error) {
      setMessage({ type: "error", text: error.message || "An error occurred" });
    } finally {
      setIsSaving(false);
    }
  };

  const handleSwitchToClient = async () => {
    try {
      setIsSwitching(true);
      setMessage({ type: "", text: "" });
      await switchAccountType("client");
      setMessage({ type: "success", text: "Account switched successfully!" });
    } catch (error) {
      setMessage({ type: "error", text: error.message || "Failed to switch account type." });
    } finally {
      setIsSwitching(false);
    }
  };

  return (
    <div className="dashboard__content hover-bgc-color">
      <div className="row pb40">
        <div className="col-lg-12">
          <div className="dashboard_title_area">
            <h2>Account Settings</h2>
            <p className="text">Manage your account information and preferences</p>
          </div>
        </div>
      </div>

      {message.text && (
        <div className={`alert alert-${message.type === "success" ? "success" : "danger"} mb20`}>
          {message.text}
        </div>
      )}

      <div className="row">
        {/* Personal Information */}
        <div className="col-xl-12">
          <div className="ps-widget bgc-white bdrs4 p30 mb30 overflow-hidden position-relative">
            <div className="bdrb1 pb15 mb25">
              <h5 className="list-title">Personal Information</h5>
            </div>
            <div className="col-xl-12">
              <form className="form-style1">
                <div className="row">
                  <div className="col-sm-6">
                    <div className="mb20">
                      <label className="heading-color ff-heading fw600 mb10">First Name</label>
                      <input
                        type="text"
                        className="form-control"
                        name="firstName"
                        value={formData.firstName}
                        onChange={handleInputChange}
                        placeholder="Enter your first name"
                      />
                    </div>
                  </div>
                  <div className="col-sm-6">
                    <div className="mb20">
                      <label className="heading-color ff-heading fw600 mb10">Last Name</label>
                      <input
                        type="text"
                        className="form-control"
                        name="lastName"
                        value={formData.lastName}
                        onChange={handleInputChange}
                        placeholder="Enter your last name"
                      />
                    </div>
                  </div>
                  <div className="col-sm-6">
                    <div className="mb20">
                      <label className="heading-color ff-heading fw600 mb10">Email</label>
                      <input
                        type="email"
                        className="form-control"
                        name="email"
                        value={formData.email}
                        disabled
                        placeholder="Email address"
                      />
                      <small className="text-muted">Email cannot be changed</small>
                    </div>
                  </div>
                  <div className="col-sm-6">
                    <div className="mb20">
                      <label className="heading-color ff-heading fw600 mb10">Phone</label>
                      <input
                        type="tel"
                        className="form-control"
                        name="phone"
                        value={formData.phone}
                        onChange={handleInputChange}
                        placeholder="+1 (555) 123-4567"
                      />
                    </div>
                  </div>
                  <div className="col-md-12">
                    <div className="mb20">
                      <label className="heading-color ff-heading fw600 mb10">Bio</label>
                      <textarea
                        cols="30"
                        rows="4"
                        className="form-control"
                        name="bio"
                        value={formData.bio}
                        onChange={handleInputChange}
                        placeholder="Tell us about yourself..."
                      ></textarea>
                    </div>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>

        {/* Address Information */}
        <div className="col-xl-12">
          <div className="ps-widget bgc-white bdrs4 p30 mb30 overflow-hidden position-relative">
            <div className="bdrb1 pb15 mb25">
              <h5 className="list-title">Address Information</h5>
            </div>
            <div className="col-xl-12">
              <form className="form-style1">
                <div className="row">
                  <div className="col-md-12">
                    <div className="mb20">
                      <label className="heading-color ff-heading fw600 mb10">Street Address</label>
                      <input
                        type="text"
                        className="form-control"
                        name="address"
                        value={formData.address}
                        onChange={handleInputChange}
                        placeholder="123 Main Street"
                      />
                    </div>
                  </div>
                  <div className="col-sm-6">
                    <div className="mb20">
                      <label className="heading-color ff-heading fw600 mb10">City</label>
                      <input
                        type="text"
                        className="form-control"
                        name="city"
                        value={formData.city}
                        onChange={handleInputChange}
                        placeholder="San Francisco"
                      />
                    </div>
                  </div>
                  <div className="col-sm-6">
                    <div className="mb20">
                      <label className="heading-color ff-heading fw600 mb10">State/Province</label>
                      <input
                        type="text"
                        className="form-control"
                        name="state"
                        value={formData.state}
                        onChange={handleInputChange}
                        placeholder="California"
                      />
                    </div>
                  </div>
                  <div className="col-sm-6">
                    <div className="mb20">
                      <label className="heading-color ff-heading fw600 mb10">Zip/Postal Code</label>
                      <input
                        type="text"
                        className="form-control"
                        name="zipCode"
                        value={formData.zipCode}
                        onChange={handleInputChange}
                        placeholder="94102"
                      />
                    </div>
                  </div>
                  <div className="col-sm-6">
                    <div className="mb20">
                      <label className="heading-color ff-heading fw600 mb10">Country</label>
                      <input
                        type="text"
                        className="form-control"
                        name="country"
                        value={formData.country}
                        onChange={handleInputChange}
                        placeholder="United States"
                      />
                    </div>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>

        {/* Social Links */}
        <div className="col-xl-12">
          <div className="ps-widget bgc-white bdrs4 p30 mb30 overflow-hidden position-relative">
            <div className="bdrb1 pb15 mb25">
              <h5 className="list-title">Social & Professional Links</h5>
            </div>
            <div className="col-xl-12">
              <form className="form-style1">
                <div className="row">
                  <div className="col-sm-6">
                    <div className="mb20">
                      <label className="heading-color ff-heading fw600 mb10">Website</label>
                      <input
                        type="url"
                        className="form-control"
                        name="website"
                        value={formData.website}
                        onChange={handleInputChange}
                        placeholder="https://yourwebsite.com"
                      />
                    </div>
                  </div>
                  <div className="col-sm-6">
                    <div className="mb20">
                      <label className="heading-color ff-heading fw600 mb10">LinkedIn</label>
                      <input
                        type="url"
                        className="form-control"
                        name="linkedin"
                        value={formData.linkedin}
                        onChange={handleInputChange}
                        placeholder="https://linkedin.com/in/username"
                      />
                    </div>
                  </div>
                  <div className="col-sm-6">
                    <div className="mb20">
                      <label className="heading-color ff-heading fw600 mb10">Twitter</label>
                      <input
                        type="text"
                        className="form-control"
                        name="twitter"
                        value={formData.twitter}
                        onChange={handleInputChange}
                        placeholder="@username"
                      />
                    </div>
                  </div>
                  <div className="col-sm-6">
                    <div className="mb20">
                      <label className="heading-color ff-heading fw600 mb10">GitHub</label>
                      <input
                        type="text"
                        className="form-control"
                        name="github"
                        value={formData.github}
                        onChange={handleInputChange}
                        placeholder="username"
                      />
                    </div>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>

        {/* Account Type */}
        <div className="col-xl-12">
          <div className="ps-widget bgc-white bdrs4 p30 mb30 overflow-hidden position-relative">
            <div className="bdrb1 pb15 mb25">
              <h5 className="list-title">Account Type</h5>
            </div>
            <div className="col-xl-12">
              <p className="text mb20">
                Currently you are using a <strong>Freelancer</strong> account.
                Need to post projects? Switch your account to client mode.
              </p>
              <button
                type="button"
                className="btn btn-outline-primary"
                onClick={handleSwitchToClient}
                disabled={isSwitching}
              >
                {isSwitching ? "Switching..." : "Switch to Client"}
              </button>
            </div>
          </div>
        </div>

        {/* Save Button */}
        <div className="col-md-12">
          <div className="text-start">
            <button
              className="ud-btn btn-thm"
              type="button"
              onClick={handleSaveSettings}
              disabled={isSaving}
            >
              {isSaving ? "Saving..." : "Save Changes"}
              <i className="fal fa-arrow-right-long"></i>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
