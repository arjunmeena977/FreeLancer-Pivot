import { useEffect, useMemo, useState } from "react";
import AdminDashboardLayout from "../../../../components/dashboard/AdminDashboardLayout";
import { createMarketingBanner, fetchMarketingBanners } from "@/services/adminMarketingApi";

const statusOptions = ["All Status", "Active", "Scheduled", "Expired", "Draft"];

const statusBadgeClass = (status) => {
  switch (status) {
    case "Active":
      return "bg-success";
    case "Scheduled":
      return "bg-warning";
    case "Expired":
      return "bg-danger";
    case "Draft":
      return "bg-secondary";
    default:
      return "bg-light";
  }
};

const offerTypes = [
  { value: "general_offer", label: "General Offer" },
  { value: "upgrade_offer", label: "Upgrade Offer" },
  { value: "coupon_offer", label: "Coupon Banner" },
];
const audienceOptions = [
  { value: "all_users", label: "All Users" },
  { value: "freelancers", label: "Freelancers" },
  { value: "clients", label: "Clients" },
  { value: "admins", label: "Admins" },
];
const planOptions = ["Starter", "Pro", "Elite", "Unlimited"];

const formatNumber = (value) => {
  if (typeof value !== "number") return "N/A";
  return value.toLocaleString();
};

export default function MarketingBanners() {
  const [banners, setBanners] = useState([]);
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [apiError, setApiError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    headline: "",
    subheadline: "",
    placement: "",
    imageUrl: "",
    offerType: "upgrade_offer",
    targetPlan: "Pro",
    ctaText: "Upgrade Now",
    ctaUrl: "/pricing",
    audienceType: "freelancers",
    backgroundTheme: "primary",
    startsAt: "",
    endsAt: "",
    isUpgradeOffer: true,
    impressions: "",
    clicks: "",
    status: "Draft",
    duration: "",
  });
  const [formErrors, setFormErrors] = useState({});

  useEffect(() => {
    let isMounted = true;

    const loadBanners = async () => {
      try {
        const data = await fetchMarketingBanners();
        if (isMounted) setBanners(data);
      } catch (error) {
        if (isMounted) {
          setApiError(error.message || "Failed to load banners.");
        }
      }
    };

    loadBanners();

    return () => {
      isMounted = false;
    };
  }, []);

  const filteredBanners = useMemo(() => {
    if (statusFilter === "All Status") {
      return banners;
    }
    return banners.filter((banner) => banner.status === statusFilter);
  }, [banners, statusFilter]);

  const totals = useMemo(() => {
    const total = banners.length;
    const active = banners.filter((banner) => banner.status === "Active").length;
    const scheduled = banners.filter((banner) => banner.status === "Scheduled").length;
    const upgradeOffers = banners.filter((banner) => banner.isUpgradeOffer).length;

    return {
      total,
      active,
      scheduled,
      upgradeOffers,
    };
  }, [banners]);

  const resetForm = () => {
    setFormData({
      title: "",
      headline: "",
      subheadline: "",
      placement: "",
      imageUrl: "",
      offerType: "upgrade_offer",
      targetPlan: "Pro",
      ctaText: "Upgrade Now",
      ctaUrl: "/pricing",
      audienceType: "freelancers",
      backgroundTheme: "primary",
      startsAt: "",
      endsAt: "",
      isUpgradeOffer: true,
      impressions: "",
      clicks: "",
      status: "Draft",
      duration: "",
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
    const impressionsValue = Number(formData.impressions);
    const clicksValue = Number(formData.clicks);

    if (!formData.title.trim()) {
      errors.title = "Title is required.";
    }
    if (!formData.headline.trim()) {
      errors.headline = "Headline is required.";
    }
    if (!formData.placement.trim()) {
      errors.placement = "Placement is required.";
    }
    if (!formData.imageUrl.trim()) {
      errors.imageUrl = "Image URL is required.";
    }
    if (formData.impressions && (!Number.isFinite(impressionsValue) || impressionsValue < 0)) {
      errors.impressions = "Impressions must be 0 or greater.";
    }
    if (formData.clicks && (!Number.isFinite(clicksValue) || clicksValue < 0)) {
      errors.clicks = "Clicks must be 0 or greater.";
    }

    return errors;
  };

  const handleCreateBanner = async (event) => {
    event.preventDefault();

    const errors = validateForm();
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    try {
      setIsSaving(true);
      setFormErrors({});

      const createdBanner = await createMarketingBanner({
        title: formData.title.trim(),
        headline: formData.headline.trim(),
        subheadline: formData.subheadline.trim() || null,
        placement: formData.placement.trim(),
        imageUrl: formData.imageUrl.trim(),
        offerType: formData.offerType,
        targetPlan: formData.targetPlan,
        ctaText: formData.ctaText.trim() || null,
        ctaUrl: formData.ctaUrl.trim() || null,
        audienceType: formData.audienceType,
        backgroundTheme: formData.backgroundTheme,
        startsAt: formData.startsAt || null,
        endsAt: formData.endsAt || null,
        isUpgradeOffer: formData.isUpgradeOffer,
        impressions: formData.impressions === "" ? null : Number(formData.impressions),
        clicks: formData.clicks === "" ? null : Number(formData.clicks),
        status: formData.status,
        duration: formData.duration.trim() || null,
      });

      setBanners((prev) => [createdBanner, ...prev]);
      setSuccessMessage("Banner offer created successfully.");
      setIsModalOpen(false);
      resetForm();
    } catch (error) {
      setFormErrors((prev) => ({
        ...prev,
        api: error.message || "Failed to create banner.",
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
                <h2 className="mb-1">Upgrade Offer Banners</h2>
                <p className="text-muted mb-0">
                  Configure banner-based upgrade offers and promotional placements.
                </p>
              </div>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setIsModalOpen(true)}
              >
                + Add New Banner
              </button>
            </div>
          </div>
        </div>

        {/* Stats */}
        {(apiError || successMessage) && (
          <div className="row mb20">
            <div className="col-lg-12">
              {apiError && <div className="alert alert-danger mb-2">{apiError}</div>}
              {successMessage && <div className="alert alert-success mb-0">{successMessage}</div>}
            </div>
          </div>
        )}

        <div className="row g-4 mb40">
          <div className="col-sm-6 col-xxl-3">
            <div className="stat-card">
              <div>
                <div className="stat-title">Total Banners</div>
                <div className="stat-value">{totals.total}</div>
              </div>
              <div className="stat-icon bg-primary">
                <i className="fas fa-images"></i>
              </div>
            </div>
          </div>

          <div className="col-sm-6 col-xxl-3">
            <div className="stat-card">
              <div>
                <div className="stat-title">Active</div>
                <div className="stat-value">{totals.active}</div>
              </div>
              <div className="stat-icon bg-success">
                <i className="fas fa-eye"></i>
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
                <div className="stat-title">Upgrade Offers</div>
                <div className="stat-value">{totals.upgradeOffers}</div>
              </div>
              <div className="stat-icon bg-danger">
                <i className="fas fa-arrow-up"></i>
              </div>
            </div>
          </div>
        </div>

        {/* Banner Table */}
        <div className="row">
          <div className="col-xl-12">
            <div className="modern-card p30">
              <div className="d-flex justify-content-between align-items-center mb20">
                <h4 className="mb-0">Banner List</h4>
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
                      <th>Banner</th>
                      <th>Offer</th>
                      <th>Placement</th>
                      <th>Audience</th>
                      <th>Plan</th>
                      <th>Performance</th>
                      <th>Status</th>
                      <th>Schedule</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredBanners.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="text-center text-muted">
                          No banners found for this status.
                        </td>
                      </tr>
                    ) : (
                      filteredBanners.map((banner) => {
                        const action = actionConfig(banner.status);
                        return (
                          <tr key={banner.id}>
                            <td>
                              <img
                                src={banner.imageUrl}
                                alt={banner.title}
                                style={{ width: 80, borderRadius: 8 }}
                              />
                            </td>
                            <td>
                              <div className="fw-semibold">{banner.headline || banner.title}</div>
                              <small className="text-muted">{banner.offerType?.replaceAll("_", " ")}</small>
                            </td>
                            <td>{banner.placement}</td>
                            <td>{banner.audienceType?.replaceAll("_", " ")}</td>
                            <td>{banner.targetPlan || "—"}</td>
                            <td>{formatNumber(banner.impressions)} / {formatNumber(banner.clicks)}</td>
                            <td>
                              <span className={`badge ${statusBadgeClass(banner.status)}`}>
                                {banner.status}
                              </span>
                            </td>
                            <td>
                              {banner.startsAt || banner.endsAt
                                ? `${banner.startsAt ? new Date(banner.startsAt).toLocaleDateString() : "Now"} - ${banner.endsAt ? new Date(banner.endsAt).toLocaleDateString() : "Open"}`
                                : banner.duration || "N/A"}
                            </td>
                            <td>
                              <span className={`badge ${banner.isUpgradeOffer ? "bg-success" : "bg-secondary"}`}>
                                {banner.isUpgradeOffer ? "Upgrade" : "Standard"}
                              </span>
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
        <div className="banner-modal">
          <div className="banner-modal-card">
            <div className="banner-modal-header">
              <h4 className="mb-0">Create Upgrade Banner Offer</h4>
              <button type="button" onClick={closeModal}>
                x
              </button>
            </div>

            <form onSubmit={handleCreateBanner}>
              <div className="banner-modal-body">
                <div className="row">
                  <div className="col-md-6 mb15">
                    <label className="form-label">Title</label>
                    <input
                      type="text"
                      className="form-control"
                      name="title"
                      value={formData.title}
                      onChange={handleChange}
                      placeholder="Homepage Sale"
                    />
                    {formErrors.title && (
                      <small className="text-danger">{formErrors.title}</small>
                    )}
                  </div>

                  <div className="col-md-6 mb15">
                    <label className="form-label">Headline</label>
                    <input
                      type="text"
                      className="form-control"
                      name="headline"
                      value={formData.headline}
                      onChange={handleChange}
                      placeholder="Upgrade to Pro and bid faster"
                    />
                    {formErrors.headline && <small className="text-danger">{formErrors.headline}</small>}
                  </div>

                  <div className="col-md-12 mb15">
                    <label className="form-label">Subheadline</label>
                    <input
                      type="text"
                      className="form-control"
                      name="subheadline"
                      value={formData.subheadline}
                      onChange={handleChange}
                      placeholder="Unlock premium visibility, more bids, and faster support."
                    />
                  </div>

                  <div className="col-md-6 mb15">
                    <label className="form-label">Placement</label>
                    <input
                      type="text"
                      className="form-control"
                      name="placement"
                      value={formData.placement}
                      onChange={handleChange}
                      placeholder="Homepage Top"
                    />
                    {formErrors.placement && (
                      <small className="text-danger">{formErrors.placement}</small>
                    )}
                  </div>

                  <div className="col-md-12 mb15">
                    <label className="form-label">Image URL</label>
                    <input
                      type="text"
                      className="form-control"
                      name="imageUrl"
                      value={formData.imageUrl}
                      onChange={handleChange}
                      placeholder="/images/banner4.jpg"
                    />
                    {formErrors.imageUrl && (
                      <small className="text-danger">{formErrors.imageUrl}</small>
                    )}
                  </div>

                  <div className="col-md-4 mb15">
                    <label className="form-label">Offer Type</label>
                    <select className="form-select" name="offerType" value={formData.offerType} onChange={handleChange}>
                      {offerTypes.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                    </select>
                  </div>

                  <div className="col-md-4 mb15">
                    <label className="form-label">Target Plan</label>
                    <select className="form-select" name="targetPlan" value={formData.targetPlan} onChange={handleChange}>
                      {planOptions.map((plan) => <option key={plan} value={plan}>{plan}</option>)}
                    </select>
                  </div>

                  <div className="col-md-4 mb15">
                    <label className="form-label">Audience</label>
                    <select className="form-select" name="audienceType" value={formData.audienceType} onChange={handleChange}>
                      {audienceOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                    </select>
                  </div>

                  <div className="col-md-6 mb15">
                    <label className="form-label">CTA Text</label>
                    <input className="form-control" name="ctaText" value={formData.ctaText} onChange={handleChange} placeholder="Upgrade Now" />
                  </div>

                  <div className="col-md-6 mb15">
                    <label className="form-label">CTA URL</label>
                    <input className="form-control" name="ctaUrl" value={formData.ctaUrl} onChange={handleChange} placeholder="/pricing" />
                  </div>

                  <div className="col-md-4 mb15">
                    <label className="form-label">Theme</label>
                    <input className="form-control" name="backgroundTheme" value={formData.backgroundTheme} onChange={handleChange} placeholder="primary" />
                  </div>

                  <div className="col-md-4 mb15">
                    <label className="form-label">Starts At</label>
                    <input className="form-control" type="datetime-local" name="startsAt" value={formData.startsAt} onChange={handleChange} />
                  </div>

                  <div className="col-md-4 mb15">
                    <label className="form-label">Ends At</label>
                    <input className="form-control" type="datetime-local" name="endsAt" value={formData.endsAt} onChange={handleChange} />
                  </div>

                  <div className="col-md-4 mb15">
                    <label className="form-label">Impressions</label>
                    <input
                      type="number"
                      min="0"
                      className="form-control"
                      name="impressions"
                      value={formData.impressions}
                      onChange={handleChange}
                      placeholder="45000"
                    />
                    {formErrors.impressions && (
                      <small className="text-danger">{formErrors.impressions}</small>
                    )}
                  </div>

                  <div className="col-md-4 mb15">
                    <label className="form-label">Clicks</label>
                    <input
                      type="number"
                      min="0"
                      className="form-control"
                      name="clicks"
                      value={formData.clicks}
                      onChange={handleChange}
                      placeholder="3500"
                    />
                    {formErrors.clicks && (
                      <small className="text-danger">{formErrors.clicks}</small>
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
                      <option value="Active">Active</option>
                      <option value="Scheduled">Scheduled</option>
                      <option value="Expired">Expired</option>
                      <option value="Draft">Draft</option>
                    </select>
                  </div>

                  <div className="col-md-12 mb15">
                    <label className="form-label">Duration</label>
                    <input
                      type="text"
                      className="form-control"
                      name="duration"
                      value={formData.duration}
                      onChange={handleChange}
                      placeholder="01 Aug - 31 Aug"
                    />
                  </div>

                  <div className="col-md-12 mb15">
                    <div className="form-check">
                      <input className="form-check-input" type="checkbox" name="isUpgradeOffer" checked={formData.isUpgradeOffer} onChange={handleChange} id="isUpgradeOffer" />
                      <label className="form-check-label" htmlFor="isUpgradeOffer">
                        Mark as banner-based upgrade offer
                      </label>
                    </div>
                  </div>
                </div>
                {formErrors.api && (
                  <div className="text-danger mt10">{formErrors.api}</div>
                )}
              </div>

              <div className="banner-modal-footer">
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={closeModal}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={isSaving}>
                  {isSaving ? "Adding..." : "Add Banner"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style>{`
        .banner-modal {
          position: fixed;
          inset: 0;
          background: rgba(0, 0, 0, 0.6);
          display: flex;
          justify-content: center;
          align-items: center;
          z-index: 1000;
          padding: 16px;
        }

        .banner-modal-card {
          background: #fff;
          width: min(920px, 100%);
          border-radius: 10px;
          overflow: hidden;
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.2);
        }

        .banner-modal-header,
        .banner-modal-footer {
          padding: 16px 20px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-bottom: 1px solid #eee;
        }

        .banner-modal-footer {
          border-top: 1px solid #eee;
          border-bottom: none;
          justify-content: flex-end;
          gap: 10px;
        }

        .banner-modal-body {
          padding: 20px;
        }

        .banner-modal-header button {
          border: none;
          background: none;
          font-size: 18px;
          cursor: pointer;
        }
      `}</style>
    </AdminDashboardLayout>
  );
}
