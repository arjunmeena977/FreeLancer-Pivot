import { useEffect, useMemo, useState } from "react";
import { API } from "@/Common/ServerAPI";
import AdminDashboardLayout from "../../../../components/dashboard/AdminDashboardLayout";

const statusOptions = ["All Status", "Sent", "Scheduled", "Draft"];

const statusBadgeClass = (status) => {
  switch (status) {
    case "Sent":
      return "bg-success";
    case "Scheduled":
      return "bg-warning";
    case "Draft":
      return "bg-secondary";
    default:
      return "bg-light";
  }
};

const actionConfig = (status) => {
  switch (status) {
    case "Sent":
      return { label: "View", className: "btn-outline-primary" };
    case "Scheduled":
      return { label: "Edit", className: "btn-outline-secondary" };
    case "Draft":
      return { label: "Continue", className: "btn-warning" };
    default:
      return { label: "View", className: "btn-outline-primary" };
  }
};

const getRateClass = (value) => {
  if (typeof value !== "number") return "";
  if (value >= 30) return "text-success";
  if (value >= 20) return "text-warning";
  return "text-danger";
};

const formatRate = (value) => {
  if (typeof value !== "number") return "N/A";
  return `${value.toFixed(1)}%`;
};

export default function MarketingNewsletters() {
  const [newsletters, setNewsletters] = useState([]);
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [apiError, setApiError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    subject: "",
    audience: "",
    sendTime: "",
    openRate: "",
    clickRate: "",
    status: "Draft",
  });
  const [formErrors, setFormErrors] = useState({});

  useEffect(() => {
    let isMounted = true;

    const loadNewsletters = async () => {
      try {
        const accessToken = localStorage.getItem("access_token");
        if (!accessToken) {
          setApiError("Please login to load newsletters.");
          return;
        }

        const response = await fetch(`${API.BaseUrl}/admin/marketing/newsletters`, {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        });
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || data.message || "Failed to load newsletters");
        }

        if (isMounted && Array.isArray(data.newsletters)) {
          setNewsletters(data.newsletters);
        }
      } catch (error) {
        if (isMounted) {
          setApiError(error.message || "Failed to load newsletters.");
        }
      }
    };

    loadNewsletters();

    return () => {
      isMounted = false;
    };
  }, []);

  const filteredNewsletters = useMemo(() => {
    if (statusFilter === "All Status") {
      return newsletters;
    }
    return newsletters.filter((newsletter) => newsletter.status === statusFilter);
  }, [newsletters, statusFilter]);

  const totals = useMemo(() => {
    const total = newsletters.length;
    const sent = newsletters.filter((newsletter) => newsletter.status === "Sent").length;
    const scheduled = newsletters.filter((newsletter) => newsletter.status === "Scheduled").length;
    const openRates = newsletters
      .map((newsletter) => newsletter.openRate)
      .filter((value) => typeof value === "number");
    const avgOpenRate = openRates.length
      ? openRates.reduce((sum, value) => sum + value, 0) / openRates.length
      : 0;

    return {
      total,
      sent,
      scheduled,
      avgOpenRate,
    };
  }, [newsletters]);

  const resetForm = () => {
    setFormData({
      title: "",
      subject: "",
      audience: "",
      sendTime: "",
      openRate: "",
      clickRate: "",
      status: "Draft",
    });
    setFormErrors({});
  };

  const closeModal = () => {
    setIsModalOpen(false);
    resetForm();
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const validateForm = () => {
    const errors = {};
    const openValue = Number(formData.openRate);
    const clickValue = Number(formData.clickRate);

    if (!formData.title.trim()) {
      errors.title = "Title is required.";
    }
    if (!formData.subject.trim()) {
      errors.subject = "Subject is required.";
    }
    if (!formData.audience.trim()) {
      errors.audience = "Audience is required.";
    }
    if (formData.openRate && (!Number.isFinite(openValue) || openValue < 0 || openValue > 100)) {
      errors.openRate = "Open rate must be between 0 and 100.";
    }
    if (formData.clickRate && (!Number.isFinite(clickValue) || clickValue < 0 || clickValue > 100)) {
      errors.clickRate = "Click rate must be between 0 and 100.";
    }

    return errors;
  };

  const handleCreateNewsletter = async (event) => {
    event.preventDefault();

    const errors = validateForm();
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    try {
      setIsSaving(true);
      setFormErrors({});

      const accessToken = localStorage.getItem("access_token");
      if (!accessToken) {
        throw new Error("Please login to continue.");
      }

      const response = await fetch(`${API.BaseUrl}/admin/marketing/newsletters`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          title: formData.title.trim(),
          subject: formData.subject.trim(),
          audience: formData.audience.trim(),
          sendTime: formData.sendTime.trim() || null,
          openRate: formData.openRate === "" ? null : Number(formData.openRate),
          clickRate: formData.clickRate === "" ? null : Number(formData.clickRate),
          status: formData.status,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || data.message || "Failed to create newsletter.");
      }

      const createdNewsletter = data.newsletter || data.data || data;
      setNewsletters((prev) => [createdNewsletter, ...prev]);
      setIsModalOpen(false);
      resetForm();
    } catch (error) {
      setFormErrors((prev) => ({
        ...prev,
        api: error.message || "Failed to create newsletter.",
      }));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <AdminDashboardLayout adminRole="marketing_admin">
      <div className="dashboard__content">
        {/* Header */}
        <div className="row pb40">
          <div className="col-lg-12">
            <div className="modern-card p30 d-flex justify-content-between align-items-center">
              <div>
                <h2 className="mb-1">Newsletters</h2>
                <p className="text-muted mb-0">
                  Create, schedule, and manage marketing newsletters
                </p>
              </div>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setIsModalOpen(true)}
              >
                + Create Newsletter
              </button>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="row g-4 mb40">
          <div className="col-sm-6 col-xxl-3">
            <div className="stat-card">
              <div>
                <div className="stat-title">Total Newsletters</div>
                <div className="stat-value">{totals.total}</div>
              </div>
              <div className="stat-icon bg-primary">
                <i className="fas fa-newspaper"></i>
              </div>
            </div>
          </div>

          <div className="col-sm-6 col-xxl-3">
            <div className="stat-card">
              <div>
                <div className="stat-title">Sent</div>
                <div className="stat-value">{totals.sent}</div>
              </div>
              <div className="stat-icon bg-success">
                <i className="fas fa-paper-plane"></i>
              </div>
            </div>
          </div>

          <div className="col-sm-6 col-xxl-3">
            <div className="stat-card">
              <div>
                <div className="stat-title">Scheduled</div>
                <div className="stat-value">{totals.scheduled}</div>
              </div>
              <div className="stat-icon bg-warning">
                <i className="fas fa-clock"></i>
              </div>
            </div>
          </div>

          <div className="col-sm-6 col-xxl-3">
            <div className="stat-card">
              <div>
                <div className="stat-title">Avg Open Rate</div>
                <div className="stat-value">{totals.avgOpenRate.toFixed(1)}%</div>
              </div>
              <div className="stat-icon bg-info">
                <i className="fas fa-envelope-open-text"></i>
              </div>
            </div>
          </div>
        </div>

        {/* Newsletter Table */}
        <div className="row">
          <div className="col-xl-12">
            <div className="modern-card p30">
              <div className="d-flex justify-content-between align-items-center mb20">
                <h4 className="mb-0">Newsletter List</h4>
                <select
                  className="form-select form-select-sm w-auto"
                  value={statusFilter}
                  onChange={(event) => setStatusFilter(event.target.value)}
                >
                  {statusOptions.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>

              <div className="table-responsive">
                {apiError && (
                  <div className="text-danger mb10">{apiError}</div>
                )}
                <table className="table modern-table">
                  <thead>
                    <tr>
                      <th>Title</th>
                      <th>Subject</th>
                      <th>Audience</th>
                      <th>Sent / Schedule</th>
                      <th>Open Rate</th>
                      <th>Click Rate</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredNewsletters.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="text-center text-muted">
                          No newsletters found for this status.
                        </td>
                      </tr>
                    ) : (
                      filteredNewsletters.map((newsletter) => {
                        const action = actionConfig(newsletter.status);
                        return (
                          <tr key={newsletter.id}>
                            <td>{newsletter.title}</td>
                            <td>{newsletter.subject}</td>
                            <td>{newsletter.audience}</td>
                            <td>{newsletter.sendTime || "N/A"}</td>
                            <td className={getRateClass(newsletter.openRate)}>
                              {formatRate(newsletter.openRate)}
                            </td>
                            <td>{formatRate(newsletter.clickRate)}</td>
                            <td>
                              <span className={`badge ${statusBadgeClass(newsletter.status)}`}>
                                {newsletter.status}
                              </span>
                            </td>
                            <td>
                              <button className={`btn btn-sm ${action.className}`}>
                                {action.label}
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>

      {isModalOpen && (
        <div className="newsletter-modal">
          <div className="newsletter-modal-card">
            <div className="newsletter-modal-header">
              <h4 className="mb-0">Create Newsletter</h4>
              <button type="button" onClick={closeModal}>
                x
              </button>
            </div>

            <form onSubmit={handleCreateNewsletter}>
              <div className="newsletter-modal-body">
                <div className="row">
                  <div className="col-md-6 mb15">
                    <label className="form-label">Title</label>
                    <input
                      type="text"
                      className="form-control"
                      name="title"
                      value={formData.title}
                      onChange={handleChange}
                      placeholder="Weekly Product Updates"
                    />
                    {formErrors.title && (
                      <small className="text-danger">{formErrors.title}</small>
                    )}
                  </div>

                  <div className="col-md-6 mb15">
                    <label className="form-label">Subject</label>
                    <input
                      type="text"
                      className="form-control"
                      name="subject"
                      value={formData.subject}
                      onChange={handleChange}
                      placeholder="New features & improvements"
                    />
                    {formErrors.subject && (
                      <small className="text-danger">{formErrors.subject}</small>
                    )}
                  </div>

                  <div className="col-md-6 mb15">
                    <label className="form-label">Audience</label>
                    <input
                      type="text"
                      className="form-control"
                      name="audience"
                      value={formData.audience}
                      onChange={handleChange}
                      placeholder="All Users"
                    />
                    {formErrors.audience && (
                      <small className="text-danger">{formErrors.audience}</small>
                    )}
                  </div>

                  <div className="col-md-6 mb15">
                    <label className="form-label">Sent / Schedule</label>
                    <input
                      type="text"
                      className="form-control"
                      name="sendTime"
                      value={formData.sendTime}
                      onChange={handleChange}
                      placeholder="Tomorrow, 10:00 AM"
                    />
                  </div>

                  <div className="col-md-4 mb15">
                    <label className="form-label">Open Rate (%)</label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      step="0.1"
                      className="form-control"
                      name="openRate"
                      value={formData.openRate}
                      onChange={handleChange}
                      placeholder="38.4"
                    />
                    {formErrors.openRate && (
                      <small className="text-danger">{formErrors.openRate}</small>
                    )}
                  </div>

                  <div className="col-md-4 mb15">
                    <label className="form-label">Click Rate (%)</label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      step="0.1"
                      className="form-control"
                      name="clickRate"
                      value={formData.clickRate}
                      onChange={handleChange}
                      placeholder="12.1"
                    />
                    {formErrors.clickRate && (
                      <small className="text-danger">{formErrors.clickRate}</small>
                    )}
                  </div>

                  <div className="col-md-4 mb15">
                    <label className="form-label">Status</label>
                    <select
                      className="form-select"
                      name="status"
                      value={formData.status}
                      onChange={handleChange}
                    >
                      <option value="Sent">Sent</option>
                      <option value="Scheduled">Scheduled</option>
                      <option value="Draft">Draft</option>
                    </select>
                  </div>
                </div>
                {formErrors.api && (
                  <div className="text-danger mt10">{formErrors.api}</div>
                )}
              </div>

              <div className="newsletter-modal-footer">
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={closeModal}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={isSaving}>
                  {isSaving ? "Creating..." : "Create Newsletter"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style>{`
        .newsletter-modal {
          position: fixed;
          inset: 0;
          background: rgba(0, 0, 0, 0.6);
          display: flex;
          justify-content: center;
          align-items: center;
          z-index: 1000;
          padding: 16px;
        }

        .newsletter-modal-card {
          background: #fff;
          width: min(920px, 100%);
          border-radius: 10px;
          overflow: hidden;
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.2);
        }

        .newsletter-modal-header,
        .newsletter-modal-footer {
          padding: 16px 20px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-bottom: 1px solid #eee;
        }

        .newsletter-modal-footer {
          border-top: 1px solid #eee;
          border-bottom: none;
          justify-content: flex-end;
          gap: 10px;
        }

        .newsletter-modal-body {
          padding: 20px;
        }

        .newsletter-modal-header button {
          border: none;
          background: none;
          font-size: 18px;
          cursor: pointer;
        }
      `}</style>
    </AdminDashboardLayout>
  );
}
