import React, { useEffect, useRef, useState } from "react";
import ClientDashboardLayout from "@/components/dashboard/ClientDashboardLayout";
import MobileNavigation2 from "@/components/header/MobileNavigation2";
import MetaComponent from "@/components/common/MetaComponent";

const metadata = { title: "Freeio - Company Profile" };

export default function CompanyProfile() {
  const [logo, setLogo] = useState(null);
  const [preview, setPreview] = useState(null);
  const fileInputRef = useRef(null);

  const [company, setCompany] = useState({
    name: "Acme Digital Agency",
    website: "https://acme.com",
    industry: "Design & Development",
    description:
      "We provide UI/UX Design, Web Development, and digital product strategy for global clients.",
  });

  useEffect(() => {
    // Cleanup blob URLs to avoid memory leaks
    return () => {
      if (preview && typeof preview === "string" && preview.startsWith("blob:")) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  const handleLogoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Revoke previous preview (if any)
    if (preview && typeof preview === "string" && preview.startsWith("blob:")) {
      URL.revokeObjectURL(preview);
    }

    setLogo(file);
    setPreview(URL.createObjectURL(file));

    // Allow selecting the same file again to retrigger onChange
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleChange = (e) => {
    setCompany({ ...company, [e.target.name]: e.target.value });
  };

  const saveChanges = () => {
    console.log("Company Saved:", company, logo);
    alert("Company profile updated successfully!");
  };

  return (
    <>
      <MetaComponent meta={metadata} />
      <MobileNavigation2 />

      <ClientDashboardLayout>
        <div className="container-fluid py-4">

          {/* PAGE HEADER */}
          <h1 className="h3 mb-1">Company Profile</h1>
          <p className="text-muted mb-4">Edit your company information and brand assets.</p>

          {/* MAIN CARD */}
          <div className="card shadow-sm">
            <div className="card-body">

              {/* LOGO UPLOAD */}
              <h5 className="mb-3">Company Logo</h5>

              <div className="d-flex align-items-center mb-4 gap-3">
                <div>
                  <img
                    src={preview || "/images/Freeio.png"}
                    alt="Company Logo"
                    className="rounded border"
                    width="120"
                    height="120"
                    style={{ objectFit: "cover" }}
                  />
                </div>

                <div>
                  <label className="btn btn-outline-dark btn-sm mb-2">
                    Upload Logo
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      className="d-none"
                      onChange={handleLogoUpload}
                    />
                  </label>
                  <div className="text-muted small">Recommended size: 300×300px</div>
                </div>
              </div>

              <hr />

              {/* COMPANY INFO FORM */}
              <h5 className="mb-3">Company Information</h5>

              <div className="row g-3">

                {/* Name */}
                <div className="col-md-6">
                  <label className="form-label">Company Name</label>
                  <input
                    type="text"
                    className="form-control"
                    name="name"
                    value={company.name}
                    onChange={handleChange}
                  />
                </div>

                {/* Website */}
                <div className="col-md-6">
                  <label className="form-label">Website</label>
                  <input
                    type="text"
                    className="form-control"
                    name="website"
                    value={company.website}
                    onChange={handleChange}
                  />
                </div>

                {/* Industry */}
                <div className="col-md-6">
                  <label className="form-label">Industry</label>
                  <input
                    type="text"
                    className="form-control"
                    name="industry"
                    value={company.industry}
                    onChange={handleChange}
                  />
                </div>

                {/* Description */}
                <div className="col-12">
                  <label className="form-label">Company Description</label>
                  <textarea
                    name="description"
                    className="form-control"
                    rows="4"
                    value={company.description}
                    onChange={handleChange}
                  ></textarea>
                </div>
              </div>

              {/* SAVE BUTTON */}
              <div className="text-end mt-4">
                <button className="btn btn-dark px-4" onClick={saveChanges}>
                  Save Changes
                </button>
              </div>

            </div>
          </div>

        </div>
      </ClientDashboardLayout>
    </>
  );
}
