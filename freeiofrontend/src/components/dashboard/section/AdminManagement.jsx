"use client";

import { useState } from "react";
import { Tooltip } from "react-tooltip";

const initialAdmins = [
  {
    id: 1,
    role: "Content Admin",
    type: "content-admin",
    description:
      "Manages website content, blogs, pages, and media uploads.",
  },
  {
    id: 2,
    role: "Finance Admin",
    type: "finance-admin",
    description:
      "Handles billing, invoices, payments, and financial reporting.",
  },
  {
    id: 3,
    role: "Marketing Admin",
    type: "marketing-admin",
    description:
      "Responsible for campaigns, promotions, and SEO analytics.",
  },
  {
    id: 4,
    role: "Support Admin",
    type: "support-admin",
    description:
      "Manages customer tickets, chat support, and issue resolution.",
  },
];

export default function AdminManagement() {
  const [admins, setAdmins] = useState(initialAdmins);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    role: "",
    type: "",
    description: "",
  });

  // Handle input
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Add admin
  const handleAddAdmin = () => {
    if (!formData.role || !formData.type) return;

    setAdmins([
      ...admins,
      {
        id: Date.now(),
        ...formData,
      },
    ]);

    setFormData({ role: "", type: "", description: "" });
    setShowForm(false);
  };

  // Delete admin
  const handleDelete = (id) => {
    setAdmins(admins.filter((admin) => admin.id !== id));
  };

  return (
    <div className="ps-widget bgc-white bdrs4 p30 mb30 position-relative">
      {/* Header */}
      <div className="bdrb1 pb15 mb30 d-sm-flex justify-content-between">
        <h5 className="list-title">Admin Management</h5>
        <button
          className="add-more-btn text-thm border-0 bg-transparent"
          onClick={() => setShowForm(!showForm)}
        >
          <i className="icon far fa-plus mr10" />
          Add Admin
        </button>
      </div>

      {/* Add Admin Form */}
      {showForm && (
        <div className="mb30 p20 bdrs4 bg-light">
          <div className="row">
            <div className="col-md-4 mb15">
              <input
                type="text"
                className="form-control"
                placeholder="Admin Role"
                name="role"
                value={formData.role}
                onChange={handleChange}
              />
            </div>

            <div className="col-md-4 mb15">
              <input
                type="text"
                className="form-control"
                placeholder="Admin Type (e.g. content-admin)"
                name="type"
                value={formData.type}
                onChange={handleChange}
              />
            </div>

            <div className="col-md-12 mb15">
              <textarea
                className="form-control"
                placeholder="Description"
                name="description"
                value={formData.description}
                onChange={handleChange}
              />
            </div>

            <div className="col-md-12">
              <button className="ud-btn btn-thm" onClick={handleAddAdmin}>
                Add Admin
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Admin List */}
      <div className="educational-quality ps-0">
        {admins.map((admin) => (
          <div key={admin.id} className="wrapper mb40 position-relative">
            <div className="del-edit">
              <div className="d-flex">
                <span className="icon me-2" id={`edit-${admin.id}`}>
                  <Tooltip anchorSelect={`#edit-${admin.id}`}>
                    Edit (not implemented)
                  </Tooltip>
                  <span className="flaticon-pencil" />
                </span>

                <span
                  className="icon"
                  id={`delete-${admin.id}`}
                  onClick={() => handleDelete(admin.id)}
                  style={{ cursor: "pointer" }}
                >
                  <Tooltip anchorSelect={`#delete-${admin.id}`}>
                    Delete
                  </Tooltip>
                  <span className="flaticon-delete" />
                </span>
              </div>
            </div>

            <span className="tag text-uppercase">{admin.type}</span>
            <h5 className="mt15">{admin.role}</h5>
            <h6 className="text-thm">Admin Panel Access</h6>
            <p className="mb-0">{admin.description}</p>
          </div>
        ))}
      </div>

      {/* Save */}
      <div className="text-start">
        <button className="ud-btn btn-thm">
          Save Changes
          <i className="fal fa-arrow-right-long" />
        </button>
      </div>
    </div>
  );
}
