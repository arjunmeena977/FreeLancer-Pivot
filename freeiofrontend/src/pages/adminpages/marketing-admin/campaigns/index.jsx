import { useEffect, useMemo, useState } from "react";
import AdminDashboardLayout from "../../../../components/dashboard/AdminDashboardLayout";
import {
  createMarketingCampaign,
  fetchMarketingCampaigns,
  sendMarketingCampaign,
} from "@/services/adminMarketingApi";

const statusOptions = ["All Status", "Active", "Scheduled", "Draft", "Sent", "Completed"];
const campaignTypes = [
  { value: "bulk_email", label: "Bulk Promotional Email" },
  { value: "coupon_campaign", label: "Coupon Campaign" },
  { value: "onesignal_push", label: "OneSignal Push" },
  { value: "multi_channel", label: "Email + Push" },
];
const channelOptions = [
  { value: "email", label: "Email" },
  { value: "push", label: "Push" },
  { value: "multi_channel", label: "Email + Push" },
];
const audienceOptions = [
  { value: "all_users", label: "All Users" },
  { value: "freelancers", label: "Freelancers" },
  { value: "clients", label: "Clients" },
  { value: "admins", label: "Admins" },
];

const statusBadgeClass = (status) => {
  switch (status) {
    case "Active":
      return "bg-success";
    case "Scheduled":
      return "bg-info";
    case "Sent":
      return "bg-primary";
    case "Draft":
      return "bg-secondary";
    case "Completed":
      return "bg-dark";
    default:
      return "bg-light text-dark";
  }
};

const formatRate = (value) => (typeof value === "number" ? `${value.toFixed(1)}%` : "N/A");

const createInitialForm = () => ({
  name: "",
  subject: "",
  campaignType: "bulk_email",
  channel: "email",
  audienceType: "all_users",
  recipients: "1",
  openRate: "",
  clickRate: "",
  status: "Draft",
  sendTime: "",
  previewText: "",
  emailBody: "",
  couponCode: "",
  couponDiscountType: "percent",
  couponDiscountValue: "",
  couponDescription: "",
  ctaText: "",
  ctaUrl: "",
  pushTitle: "",
  pushMessage: "",
  oneSignalSegments: "Subscribed Users",
});

export default function MarketingCampaigns() {
  const [campaigns, setCampaigns] = useState([]);
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [apiError, setApiError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [sendingId, setSendingId] = useState(null);
  const [formData, setFormData] = useState(createInitialForm());
  const [formErrors, setFormErrors] = useState({});

  useEffect(() => {
    let mounted = true;

    const load = async () => {
      try {
        const data = await fetchMarketingCampaigns();
        if (mounted) setCampaigns(data);
      } catch (error) {
        if (mounted) setApiError(error.message || "Failed to load campaigns.");
      }
    };

    load();
    return () => { mounted = false; };
  }, []);

  const filteredCampaigns = useMemo(() => {
    if (statusFilter === "All Status") return campaigns;
    return campaigns.filter((campaign) => campaign.status === statusFilter);
  }, [campaigns, statusFilter]);

  const stats = useMemo(() => ({
    total: campaigns.length,
    couponCampaigns: campaigns.filter((item) => item.campaignType === "coupon_campaign").length,
    pushReady: campaigns.filter((item) => item.channel === "push" || item.channel === "multi_channel").length,
    sent: campaigns.filter((item) => item.status === "Sent").length,
  }), [campaigns]);

  const closeModal = () => {
    setIsModalOpen(false);
    setFormErrors({});
    setFormData(createInitialForm());
  };

  const handleChange = ({ target: { name, value, type, checked } }) => {
    setFormData((prev) => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
  };

  const validateForm = () => {
    const errors = {};

    if (!formData.name.trim()) errors.name = "Campaign name is required.";
    if (!formData.subject.trim()) errors.subject = "Subject is required.";
    if (!formData.previewText.trim()) errors.previewText = "Preview text helps with automation previews.";
    if ((formData.channel === "email" || formData.channel === "multi_channel") && !formData.emailBody.trim()) {
      errors.emailBody = "Email body is required for email campaigns.";
    }
    if ((formData.channel === "push" || formData.channel === "multi_channel") && !formData.pushMessage.trim()) {
      errors.pushMessage = "Push message is required for OneSignal delivery.";
    }
    if (formData.campaignType === "coupon_campaign" && !formData.couponCode.trim()) {
      errors.couponCode = "Coupon code is required for coupon campaigns.";
    }

    return errors;
  };

  const handleCreateCampaign = async (event) => {
    event.preventDefault();
    const errors = validateForm();
    if (Object.keys(errors).length) {
      setFormErrors(errors);
      return;
    }

    try {
      setIsSaving(true);
      setFormErrors({});
      const createdCampaign = await createMarketingCampaign({
        name: formData.name.trim(),
        subject: formData.subject.trim(),
        campaignType: formData.campaignType,
        channel: formData.channel,
        audienceType: formData.audienceType,
        recipients: Number(formData.recipients || 1),
        openRate: formData.openRate === "" ? null : Number(formData.openRate),
        clickRate: formData.clickRate === "" ? null : Number(formData.clickRate),
        status: formData.status,
        sendTime: formData.sendTime.trim() || null,
        previewText: formData.previewText.trim(),
        emailBody: formData.emailBody.trim(),
        couponCode: formData.couponCode.trim() || null,
        couponDiscountType: formData.couponDiscountType || null,
        couponDiscountValue: formData.couponDiscountValue === "" ? null : Number(formData.couponDiscountValue),
        couponDescription: formData.couponDescription.trim() || null,
        ctaText: formData.ctaText.trim() || null,
        ctaUrl: formData.ctaUrl.trim() || null,
        pushTitle: formData.pushTitle.trim() || null,
        pushMessage: formData.pushMessage.trim() || null,
        oneSignalSegments: formData.oneSignalSegments,
      });

      setCampaigns((prev) => [createdCampaign, ...prev]);
      setSuccessMessage("Campaign created successfully.");
      closeModal();
    } catch (error) {
      setFormErrors((prev) => ({ ...prev, api: error.message || "Failed to create campaign." }));
    } finally {
      setIsSaving(false);
    }
  };

  const handleSendNow = async (campaignId) => {
    try {
      setSendingId(campaignId);
      const result = await sendMarketingCampaign(campaignId);
      setCampaigns((prev) => prev.map((item) => (item.id === campaignId ? result.campaign : item)));
      setSuccessMessage(
        `Campaign sent. ${result.summary.emailSent} email(s) sent, ${result.summary.pushRecipients} push recipient(s) reached.`
      );
      setApiError("");
    } catch (error) {
      setApiError(error.message || "Failed to send campaign.");
    } finally {
      setSendingId(null);
    }
  };

  return (
    <AdminDashboardLayout adminRole="marketing_admin">
      <div className="dashboard__content">
        <div className="row pb40">
          <div className="col-lg-12">
            <div className="modern-card p30 d-flex justify-content-between align-items-center gap-3 flex-wrap">
              <div>
                <h2 className="mb-1">Marketing Automation</h2>
                <p className="text-muted mb-0">Bulk promotional email, coupon campaigns, and OneSignal push from one control panel.</p>
              </div>
              <button type="button" className="btn btn-primary" onClick={() => setIsModalOpen(true)}>
                + New Automation Campaign
              </button>
            </div>
          </div>
        </div>

        {(apiError || successMessage) && (
          <div className="row mb20">
            <div className="col-lg-12">
              {apiError && <div className="alert alert-danger mb-2">{apiError}</div>}
              {successMessage && <div className="alert alert-success mb-0">{successMessage}</div>}
            </div>
          </div>
        )}

        <div className="row g-4 mb40">
          {[
            ["Total Campaigns", stats.total, "fas fa-bullhorn", "bg-primary"],
            ["Coupon Campaigns", stats.couponCampaigns, "fas fa-ticket-alt", "bg-success"],
            ["Push-enabled", stats.pushReady, "fas fa-bell", "bg-warning"],
            ["Sent", stats.sent, "fas fa-paper-plane", "bg-info"],
          ].map(([label, value, icon, color]) => (
            <div className="col-sm-6 col-xxl-3" key={label}>
              <div className="stat-card">
                <div>
                  <div className="stat-title">{label}</div>
                  <div className="stat-value">{value}</div>
                </div>
                <div className={`stat-icon ${color}`}><i className={icon}></i></div>
              </div>
            </div>
          ))}
        </div>

        <div className="row">
          <div className="col-xl-12">
            <div className="modern-card p30">
              <div className="d-flex justify-content-between align-items-center mb20 gap-3 flex-wrap">
                <h4 className="mb-0">Campaign Queue</h4>
                <select className="form-select form-select-sm w-auto" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                  {statusOptions.map((status) => <option key={status}>{status}</option>)}
                </select>
              </div>

              <div className="table-responsive">
                <table className="table modern-table align-middle">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Type</th>
                      <th>Channel</th>
                      <th>Audience</th>
                      <th>Subject</th>
                      <th>Metrics</th>
                      <th>Status</th>
                      <th>Last Run</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredCampaigns.length === 0 ? (
                      <tr>
                        <td colSpan={9} className="text-center text-muted">No campaigns found.</td>
                      </tr>
                    ) : filteredCampaigns.map((campaign) => (
                      <tr key={campaign.id}>
                        <td>
                          <div className="fw-semibold">{campaign.name}</div>
                          <small className="text-muted">{campaign.previewText || "No preview text"}</small>
                        </td>
                        <td><span className="badge bg-light text-dark">{campaign.campaignType?.replaceAll("_", " ")}</span></td>
                        <td>{campaign.channel?.replaceAll("_", " ")}</td>
                        <td>{campaign.audienceType?.replaceAll("_", " ")}</td>
                        <td>{campaign.subject}</td>
                        <td>
                          <div><strong>{campaign.sentCount || 0}</strong> email sent</div>
                          <small className="text-muted">Push: {campaign.pushSuccessCount || 0} · Open: {formatRate(campaign.openRate)}</small>
                        </td>
                        <td><span className={`badge ${statusBadgeClass(campaign.status)}`}>{campaign.status}</span></td>
                        <td>{campaign.lastRunAt ? new Date(campaign.lastRunAt).toLocaleString() : campaign.sendTime || "Not sent yet"}</td>
                        <td>
                          <button
                            className="btn btn-sm btn-primary"
                            disabled={sendingId === campaign.id}
                            onClick={() => handleSendNow(campaign.id)}
                          >
                            {sendingId === campaign.id ? "Sending..." : "Send Now"}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>

      {isModalOpen && (
        <div className="campaign-modal">
          <div className="campaign-modal-card">
            <div className="campaign-modal-header">
              <h4 className="mb-0">Create Automation Campaign</h4>
              <button type="button" onClick={closeModal}>x</button>
            </div>

            <form onSubmit={handleCreateCampaign}>
              <div className="campaign-modal-body">
                <div className="row">
                  <div className="col-md-6 mb15">
                    <label className="form-label">Campaign Name</label>
                    <input className="form-control" name="name" value={formData.name} onChange={handleChange} placeholder="Q2 Upgrade Blast" />
                    {formErrors.name && <small className="text-danger">{formErrors.name}</small>}
                  </div>
                  <div className="col-md-6 mb15">
                    <label className="form-label">Subject</label>
                    <input className="form-control" name="subject" value={formData.subject} onChange={handleChange} placeholder="Upgrade and save 20% this week" />
                    {formErrors.subject && <small className="text-danger">{formErrors.subject}</small>}
                  </div>

                  <div className="col-md-4 mb15">
                    <label className="form-label">Campaign Type</label>
                    <select className="form-select" name="campaignType" value={formData.campaignType} onChange={handleChange}>
                      {campaignTypes.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                    </select>
                  </div>
                  <div className="col-md-4 mb15">
                    <label className="form-label">Channel</label>
                    <select className="form-select" name="channel" value={formData.channel} onChange={handleChange}>
                      {channelOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                    </select>
                  </div>
                  <div className="col-md-4 mb15">
                    <label className="form-label">Audience</label>
                    <select className="form-select" name="audienceType" value={formData.audienceType} onChange={handleChange}>
                      {audienceOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                    </select>
                  </div>

                  <div className="col-md-4 mb15">
                    <label className="form-label">Estimated Recipients</label>
                    <input className="form-control" name="recipients" value={formData.recipients} onChange={handleChange} type="number" min="1" />
                  </div>
                  <div className="col-md-4 mb15">
                    <label className="form-label">Status</label>
                    <select className="form-select" name="status" value={formData.status} onChange={handleChange}>
                      <option value="Draft">Draft</option>
                      <option value="Scheduled">Scheduled</option>
                      <option value="Active">Active</option>
                    </select>
                  </div>
                  <div className="col-md-4 mb15">
                    <label className="form-label">Schedule Label</label>
                    <input className="form-control" name="sendTime" value={formData.sendTime} onChange={handleChange} placeholder="Tomorrow, 9:00 AM" />
                  </div>

                  <div className="col-md-12 mb15">
                    <label className="form-label">Preview Text</label>
                    <input className="form-control" name="previewText" value={formData.previewText} onChange={handleChange} placeholder="Limited-time promotion for high-intent users" />
                    {formErrors.previewText && <small className="text-danger">{formErrors.previewText}</small>}
                  </div>

                  <div className="col-md-12 mb15">
                    <label className="form-label">Email Body</label>
                    <textarea className="form-control" rows="5" name="emailBody" value={formData.emailBody} onChange={handleChange} placeholder="Write the promotional email content here..." />
                    {formErrors.emailBody && <small className="text-danger">{formErrors.emailBody}</small>}
                  </div>

                  <div className="col-md-4 mb15">
                    <label className="form-label">Coupon Code</label>
                    <input className="form-control" name="couponCode" value={formData.couponCode} onChange={handleChange} placeholder="UPGRADE20" />
                    {formErrors.couponCode && <small className="text-danger">{formErrors.couponCode}</small>}
                  </div>
                  <div className="col-md-4 mb15">
                    <label className="form-label">Discount Type</label>
                    <select className="form-select" name="couponDiscountType" value={formData.couponDiscountType} onChange={handleChange}>
                      <option value="percent">Percent</option>
                      <option value="fixed">Fixed USD</option>
                    </select>
                  </div>
                  <div className="col-md-4 mb15">
                    <label className="form-label">Discount Value</label>
                    <input className="form-control" name="couponDiscountValue" value={formData.couponDiscountValue} onChange={handleChange} type="number" min="0" step="0.01" placeholder="20" />
                  </div>

                  <div className="col-md-12 mb15">
                    <label className="form-label">Coupon Description</label>
                    <input className="form-control" name="couponDescription" value={formData.couponDescription} onChange={handleChange} placeholder="Valid on Pro and Elite upgrades through Sunday." />
                  </div>

                  <div className="col-md-6 mb15">
                    <label className="form-label">CTA Text</label>
                    <input className="form-control" name="ctaText" value={formData.ctaText} onChange={handleChange} placeholder="Upgrade Now" />
                  </div>
                  <div className="col-md-6 mb15">
                    <label className="form-label">CTA URL</label>
                    <input className="form-control" name="ctaUrl" value={formData.ctaUrl} onChange={handleChange} placeholder="https://freelancepivot.com/pricing" />
                  </div>

                  <div className="col-md-6 mb15">
                    <label className="form-label">Push Title</label>
                    <input className="form-control" name="pushTitle" value={formData.pushTitle} onChange={handleChange} placeholder="Exclusive offer just for you" />
                  </div>
                  <div className="col-md-6 mb15">
                    <label className="form-label">OneSignal Segments</label>
                    <input className="form-control" name="oneSignalSegments" value={formData.oneSignalSegments} onChange={handleChange} placeholder="Subscribed Users, Engaged Users" />
                  </div>

                  <div className="col-md-12 mb15">
                    <label className="form-label">Push Message</label>
                    <textarea className="form-control" rows="3" name="pushMessage" value={formData.pushMessage} onChange={handleChange} placeholder="Send a short push notification message here..." />
                    {formErrors.pushMessage && <small className="text-danger">{formErrors.pushMessage}</small>}
                  </div>

                  <div className="col-md-6 mb15">
                    <label className="form-label">Expected Open Rate (%)</label>
                    <input className="form-control" type="number" name="openRate" value={formData.openRate} onChange={handleChange} min="0" max="100" step="0.1" placeholder="25.0" />
                  </div>
                  <div className="col-md-6 mb15">
                    <label className="form-label">Expected Click Rate (%)</label>
                    <input className="form-control" type="number" name="clickRate" value={formData.clickRate} onChange={handleChange} min="0" max="100" step="0.1" placeholder="8.5" />
                  </div>
                </div>

                {formErrors.api && <div className="text-danger mt10">{formErrors.api}</div>}
              </div>

              <div className="campaign-modal-footer">
                <button type="button" className="btn btn-outline-secondary" onClick={closeModal}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={isSaving}>{isSaving ? "Saving..." : "Create Campaign"}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style>{`
        .campaign-modal {
          position: fixed;
          inset: 0;
          background: rgba(0, 0, 0, 0.6);
          display: flex;
          justify-content: center;
          align-items: center;
          z-index: 1000;
          padding: 16px;
        }

        .campaign-modal-card {
          background: #fff;
          width: min(1100px, 100%);
          max-height: 92vh;
          border-radius: 10px;
          overflow: auto;
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.2);
        }

        .campaign-modal-header,
        .campaign-modal-footer {
          padding: 16px 20px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-bottom: 1px solid #eee;
          background: #fff;
          position: sticky;
          z-index: 2;
        }

        .campaign-modal-header { top: 0; }

        .campaign-modal-footer {
          bottom: 0;
          border-top: 1px solid #eee;
          border-bottom: none;
          justify-content: flex-end;
          gap: 10px;
        }

        .campaign-modal-body { padding: 20px; }
        .campaign-modal-header button {
          border: none;
          background: none;
          font-size: 18px;
          cursor: pointer;
        }
      `}</style>
    </AdminDashboardLayout>
  );
}
