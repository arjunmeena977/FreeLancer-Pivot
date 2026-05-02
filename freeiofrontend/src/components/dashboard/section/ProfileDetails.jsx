import React, { useState, useEffect } from "react";
import SelectInput from "../option/SelectInput";
import { Link } from "react-router-dom";
import { API, EndPoint } from "@/Common/ServerAPI";
import { updatePersonalInfo, getCompleteProfile } from "@/services/profileApi";
import {
  LANGUAGES,
  CURRENCIES,
  formatLanguageLabel,
  formatCurrencyLabel,
} from "@/data/preferences";

export default function ProfileDetails() {
  const [getHourly, setHourly] = useState({
    option: "Select",
    value: null,
  });
  // ... (keep other states)
  const [selectedImage, setSelectedImage] = useState(null);
  const [uploading, setUploading] = useState(false);

  const [formData, setFormData] = useState({
    user_name: "",
    user_email: "",
    phone: "",
    tagline: "",
  });

  const [loading, setLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const [getGender, setGender] = useState({
    option: "Select",
    value: null,
  });
  const [getSpecialization, setSpecialization] = useState({
    option: "Select",
    value: null,
  });
  const [getType, setType] = useState({
    option: "Select",
    value: null,
  });
  const [getCountry, setCountry] = useState({
    option: "Select",
    value: null,
  });
  const [getCity, setCity] = useState({
    option: "Select",
    value: null,
  });
  const [getLanguage, setLanguage] = useState({
    option: "Select",
    value: null,
  });
  const [getLanLevel, setLanLevel] = useState({
    option: "Select",
    value: null,
  });
  const [preferredLanguage, setPreferredLanguage] = useState({
    option: "Select",
    value: null,
  });
  const [preferredCurrency, setPreferredCurrency] = useState({
    option: "Select",
    value: null,
  });

  // Load user data
  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    if (user) {
      setFormData({
        user_name: user.user_name || "",
        user_email: user.user_email || "",
        phone: user.phone || "",
        tagline: user.tagline || "",
      });
    }

    if (user.profile_picture) {
      // Ensure we display the correct URL (prepend backend URL if relative)
      const imgUrl = user.profile_picture.startsWith("http")
        ? user.profile_picture
        : `${API.BaseUrl.replace('/api', '')}${user.profile_picture}`;
      setSelectedImage(imgUrl);
    }

    const storedLanguage = user.preferred_language
      || JSON.parse(localStorage.getItem("preferred_language") || "null");
    if (storedLanguage?.code) {
      const label = storedLanguage.english
        ? `${storedLanguage.native} � ${storedLanguage.english}`
        : storedLanguage.native;
      setPreferredLanguage({ option: label, value: storedLanguage.code });
    }

    const storedCurrency = user.preferred_currency
      || JSON.parse(localStorage.getItem("preferred_currency") || "null");
    if (storedCurrency?.code) {
      const label = storedCurrency.name
        ? `${storedCurrency.code} � ${storedCurrency.name}`
        : storedCurrency.code;
      setPreferredCurrency({ option: label, value: storedCurrency.code });
      document.documentElement.dataset.currency = storedCurrency.code;
    }
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!isEditing) {
      setIsEditing(true);
      return;
    }

    setLoading(true);

    try {
      // Prepare profile data to save
      const profileData = {
        user_name: formData.user_name,
        phone: formData.phone,
        tagline: formData.tagline,
      };

      // Add preferences if selected
      if (preferredLanguage?.value) {
        const selected = LANGUAGES.find((lang) => lang.code === preferredLanguage.value);
        if (selected) {
          profileData.preferred_language = selected.code;
        }
      }

      if (preferredCurrency?.value) {
        const selected = CURRENCIES.find((cur) => cur.code === preferredCurrency.value);
        if (selected) {
          profileData.preferred_currency = selected.code;
        }
      }

      // Call API to update profile
      await updatePersonalInfo(profileData);

      // Update localStorage after successful save
      const user = JSON.parse(localStorage.getItem("user") || "{}");
      user.user_name = formData.user_name;
      user.phone = formData.phone;
      user.tagline = formData.tagline;

      if (preferredLanguage?.value) {
        const selected = LANGUAGES.find((lang) => lang.code === preferredLanguage.value);
        if (selected) {
          const payload = {
            code: selected.code,
            native: selected.native,
            english: selected.english,
          };
          user.preferred_language = payload;
          localStorage.setItem("preferred_language", JSON.stringify(payload));
          document.documentElement.lang = selected.code;
        }
      }

      if (preferredCurrency?.value) {
        const selected = CURRENCIES.find((cur) => cur.code === preferredCurrency.value);
        if (selected) {
          const payload = {
            code: selected.code,
            name: selected.name,
          };
          user.preferred_currency = payload;
          localStorage.setItem("preferred_currency", JSON.stringify(payload));
          document.documentElement.dataset.currency = selected.code;
        }
      }

      localStorage.setItem("user", JSON.stringify(user));

      alert("Profile updated successfully!");
      setIsEditing(false);
    } catch (error) {
      console.error("Failed to save profile:", error);
      alert(error.message || "Failed to update profile. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleImageChange = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setSelectedImage(URL.createObjectURL(file));
    setUploading(true);

    try {
      const accessToken = localStorage.getItem("access_token");
      const formData = new FormData();
      formData.append("profile_picture", file);

      // Upload
      const uploadRes = await fetch(`${API.BaseUrl}${EndPoint.onboardingProfilePhotoUpload}`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${accessToken}`
        },
        body: formData
      });

      const uploadData = await uploadRes.json();
      if (uploadData.data && uploadData.data.photo_url) {
        const photoUrl = uploadData.data.photo_url;

        // Link to profile
        await fetch(`${API.BaseUrl}${EndPoint.onboardingProfilePhoto}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${accessToken}`
          },
          body: JSON.stringify({ photo_url: photoUrl })
        });

        // Update local storage
        const user = JSON.parse(localStorage.getItem("user") || "{}");
        user.profile_picture = photoUrl;
        localStorage.setItem("user", JSON.stringify(user));
      }
    } catch (error) {
      console.error("Failed to upload photo", error);
    } finally {
      setUploading(false);
    }
  };

  // handlers
  const hourlyHandler = (option, value) => {
    setHourly({ option, value });
  };
  const genderHandler = (option, value) => {
    setGender({ option, value });
  };

  const specializationHandler = (option, value) => {
    setSpecialization({ option, value });
  };
  const typeHandler = (option, value) => {
    setType({ option, value });
  };
  const countryHandler = (option, value) => {
    setCountry({ option, value });
  };
  const cityHandler = (option, value) => {
    setCity({ option, value });
  };
  const languageHandler = (option, value) => {
    setLanguage({ option, value });
  };
  const lanLevelHandler = (option, value) => {
    setLanLevel({ option, value });
  };
  const preferredLanguageHandler = (option, value) => {
    setPreferredLanguage({ option, value });
  };
  const preferredCurrencyHandler = (option, value) => {
    setPreferredCurrency({ option, value });
  };

  return (
    <>
      <div className="ps-widget bgc-white bdrs4 p30 mb30 overflow-hidden position-relative">
        <div className="bdrb1 pb15 mb25 d-flex justify-content-between align-items-center">
          <h5 className="list-title">Profile Details</h5>
          {!isEditing && (
            <button
              className="ud-btn btn-thm"
              onClick={() => setIsEditing(true)}
              style={{ padding: '5px 20px', minWidth: '120px' }}
            >
              Edit Profile
              <i className="fal fa-edit ms-2" />
            </button>
          )}
        </div>
        <div className="col-xl-7">
          <div className="profile-box d-sm-flex align-items-center mb30">
            <div className="profile-img mb20-sm">
              <img
                className="rounded-circle wa-xs"
                src={selectedImage ? selectedImage : "https://ui-avatars.com/api/?name=Freeio&size=60&background=1d78d3&color=fff&bold=true"}
                style={{
                  height: "71px",
                  width: "71px",
                  objectFit: "cover",
                  opacity: uploading ? 0.5 : 1
                }}
                alt="profile"
              />
            </div>
            <div className="profile-content ml20 ml0-xs">
              <div className="d-flex align-items-center my-3">
                <a
                  className="tag-delt text-thm2"
                  onClick={() => setSelectedImage(null)}
                >
                  <span className="flaticon-delete text-thm2" />
                </a>
                <label>
                  <input
                    type="file"
                    accept=".png, .jpg, .jpeg"
                    className="d-none"
                    onChange={handleImageChange}
                  />
                  <a className="upload-btn ml10">Upload Images</a>
                </label>
              </div>
              <p className="text mb-0">
                Max file size is 1MB, Minimum dimension: 330x300 And Suitable
                files are .jpg &amp; .png
              </p>
            </div>
          </div>
        </div>
        <div className="col-lg-7">
          <form className="form-style1">
            <div className="row">
              <div className="col-sm-6">
                <div className="mb20">
                  <label className="heading-color ff-heading fw500 mb10">
                    Username
                  </label>
                  <input
                    type="text"
                    name="user_name"
                    className="form-control"
                    placeholder={isEditing ? "Username" : ""}
                    value={formData.user_name}
                    onChange={handleInputChange}
                    readOnly
                  />
                </div>
              </div>
              <div className="col-sm-6">
                <div className="mb20">
                  <label className="heading-color ff-heading fw500 mb10">
                    Email Address
                  </label>
                  <input
                    type="email"
                    name="user_email"
                    className="form-control"
                    placeholder={isEditing ? "Email" : ""}
                    value={formData.user_email}
                    onChange={handleInputChange}
                    readOnly
                  />
                </div>
              </div>
              <div className="col-sm-6">
                <div className="mb20">
                  <label className="heading-color ff-heading fw500 mb10">
                    Phone Number
                  </label>
                  <input
                    type="text"
                    name="phone"
                    className="form-control"
                    placeholder={isEditing ? "Phone Number" : ""}
                    value={formData.phone}
                    onChange={handleInputChange}
                    readOnly={!isEditing}
                  />
                </div>
              </div>
              <div className="col-sm-6">
                <div className="mb20">
                  <label className="heading-color ff-heading fw500 mb10">
                    Tagline
                  </label>
                  <input
                    type="text"
                    name="tagline"
                    className="form-control"
                    placeholder={isEditing ? "Professional Headline" : ""}
                    value={formData.tagline}
                    onChange={handleInputChange}
                    readOnly={!isEditing}
                  />
                </div>
              </div>
              <div className="col-sm-6">
                <div className="mb20">
                  <SelectInput
                    label="Hourly Rate"
                    defaultSelect={getHourly}
                    data={[
                      { option: "$50", value: "50" },
                      { option: "$60", value: "60" },
                      { option: "$70", value: "70" },
                      { option: "$80", value: "80" },
                      { option: "$90", value: "90" },
                      { option: "$100", value: "100" },
                    ]}
                    handler={hourlyHandler}
                    disabled={!isEditing}
                  />
                </div>
              </div>
              <div className="col-sm-6">
                <div className="mb20">
                  <SelectInput
                    label="Gender"
                    defaultSelect={getGender}
                    data={[
                      { option: "Male", value: "male" },
                      {
                        option: "Female",
                        value: "female",
                      },
                      { option: "Other", value: "other" },
                    ]}
                    handler={genderHandler}
                    disabled={!isEditing}
                  />
                </div>
              </div>
              <div className="col-sm-6">
                <div className="mb20">
                  <SelectInput
                    label="Specialization"
                    defaultSelect={getSpecialization}
                    data={[
                      { option: "Male", value: "male" },
                      {
                        option: "Female",
                        value: "female",
                      },
                      { option: "Other", value: "other" },
                    ]}
                    handler={specializationHandler}
                    disabled={!isEditing}
                  />
                </div>
              </div>
              <div className="col-sm-6">
                <div className="mb20">
                  <SelectInput
                    label="Type"
                    defaultSelect={getType}
                    data={[
                      {
                        option: "Type 1",
                        value: "type-1",
                      },
                      {
                        option: "Type 2",
                        value: "type-2",
                      },
                      {
                        option: "Type 3",
                        value: "type-3",
                      },
                    ]}
                    handler={typeHandler}
                    disabled={!isEditing}
                  />
                </div>
              </div>
              <div className="col-sm-6">
                <div className="mb20">
                  <SelectInput
                    label="Country"
                    defaultSelect={getCountry}
                    data={[
                      {
                        option: "United States",
                        value: "usa",
                      },
                      {
                        option: "Canada",
                        value: "canada",
                      },
                      {
                        option: "United Kingdom",
                        value: "uk",
                      },
                      {
                        option: "Australia",
                        value: "australia",
                      },
                      {
                        option: "Germany",
                        value: "germany",
                      },
                      { option: "Japan", value: "japan" },
                    ]}
                    handler={countryHandler}
                    disabled={!isEditing}
                  />
                </div>
              </div>
              <div className="col-sm-6">
                <div className="mb20">
                  <SelectInput
                    label="City"
                    defaultSelect={getCity}
                    data={[
                      {
                        option: "New York",
                        value: "new-york",
                      },
                      {
                        option: "Toronto",
                        value: "toronto",
                      },
                      {
                        option: "London",
                        value: "london",
                      },
                      {
                        option: "Sydney",
                        value: "sydney",
                      },
                      {
                        option: "Berlin",
                        value: "berlin",
                      },
                      { option: "Tokyo", value: "tokyo" },
                    ]}
                    handler={cityHandler}
                    disabled={!isEditing}
                  />
                </div>
              </div>
              <div className="col-sm-6">
                <div className="mb20">
                  <SelectInput
                    label="Language"
                    defaultSelect={getLanguage}
                    data={[
                      {
                        option: "English",
                        value: "english",
                      },
                      {
                        option: "French",
                        value: "french",
                      },
                      {
                        option: "German",
                        value: "german",
                      },
                      {
                        option: "Japanese",
                        value: "japanese",
                      },
                    ]}
                    handler={languageHandler}
                    disabled={!isEditing}
                  />
                </div>
              </div>
              <div className="col-sm-6">
                <div className="mb20">
                  <SelectInput
                    label="Preferred Language:"
                    defaultSelect={preferredLanguage}
                    data={LANGUAGES.map((lang) => ({
                      option: formatLanguageLabel(lang),
                      value: lang.code,
                    }))}
                    handler={preferredLanguageHandler}
                    disabled={!isEditing}
                  />
                </div>
              </div>
              <div className="col-sm-6">
                <div className="mb20">
                  <SelectInput
                    label="Languages Level"
                    defaultSelect={getLanLevel}
                    data={[
                      {
                        option: "Basic",
                        value: "basic",
                      },
                      {
                        option: "Conversational",
                        value: "conversational",
                      },
                      {
                        option: "Fluent",
                        value: "fluent",
                      },
                      {
                        option: "Fluent",
                        value: "fluent",
                      },
                    ]}
                    handler={lanLevelHandler}
                    disabled={!isEditing}
                  />
                </div>
              </div>
              <div className="col-sm-6">
                <div className="mb20">
                  <SelectInput
                    label="Preferred Currency:"
                    defaultSelect={preferredCurrency}
                    data={CURRENCIES.map((cur) => ({
                      option: formatCurrencyLabel(cur),
                      value: cur.code,
                    }))}
                    handler={preferredCurrencyHandler}
                    disabled={!isEditing}
                  />
                </div>
              </div>
              <div className="col-md-12">
                <div className="mb10">
                  <label className="heading-color ff-heading fw500 mb10">
                    Introduce Yourself
                  </label>
                  <textarea cols={30} rows={6} placeholder={isEditing ? "Description" : ""} readOnly={!isEditing} />
                </div>
              </div>

              {isEditing && (
                <div className="col-md-12">
                  <div className="text-start d-flex gap-2">
                    <button
                      className="ud-btn btn-thm"
                      type="button"
                      onClick={handleSave}
                      style={{
                        padding: '5px 30px',
                        backgroundColor: 'white',
                        color: 'black',
                        border: '1px solid black'
                      }}
                    >
                      Save
                      <i className="fal fa-check ms-2" />
                    </button>
                    <button
                      className="ud-btn btn-thm"
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        setIsEditing(false);
                      }}
                      style={{ padding: '5px 30px' }}
                    >
                      Cancel
                      <i className="fal fa-plus ms-2" />
                    </button>
                  </div>
                </div>
              )}

            </div>
          </form>
        </div>
      </div>
    </>
  );
}
