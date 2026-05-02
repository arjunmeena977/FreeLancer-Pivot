import { useEffect, useMemo, useState } from "react";
import { API } from "@/Common/ServerAPI";
import AdminDashboardLayout from "../../../../components/dashboard/AdminDashboardLayout";
import { getSeoContent } from "../../../../services/adminMarketingApi";

const formatNumber = (value) => Number(value || 0).toLocaleString();

export default function MarketingAdminDashboard() {
  const [campaigns, setCampaigns] = useState([]);
  const [newsletters, setNewsletters] = useState([]);
  const [banners, setBanners] = useState([]);
  const [apiError, setApiError] = useState("");
  const [seoStats, setSeoStats] = useState({ missingSlugs: 0, missingMetaDescriptions: 0 });

  useEffect(() => {
    let isMounted = true;

    const loadData = async () => {
      try {
        const accessToken = localStorage.getItem("access_token");
        if (!accessToken) {
          setApiError("Please login to load dashboard data.");
          return;
        }

        const [campaignsRes, newslettersRes, bannersRes] = await Promise.all([
          fetch(`${API.BaseUrl}/admin/marketing/campaigns`, {
            headers: { Authorization: `Bearer ${accessToken}` },
          }),
          fetch(`${API.BaseUrl}/admin/marketing/newsletters`, {
            headers: { Authorization: `Bearer ${accessToken}` },
          }),
          fetch(`${API.BaseUrl}/admin/marketing/banners`, {
            headers: { Authorization: `Bearer ${accessToken}` },
          }),
        ]);

        const campaignsData = await campaignsRes.json();
        const newslettersData = await newslettersRes.json();
        const bannersData = await bannersRes.json();

        if (!campaignsRes.ok) {
          throw new Error(campaignsData.error || campaignsData.message || "Failed to load campaigns.");
        }
        if (!newslettersRes.ok) {
          throw new Error(newslettersData.error || newslettersData.message || "Failed to load newsletters.");
        }
        if (!bannersRes.ok) {
          throw new Error(bannersData.error || bannersData.message || "Failed to load banners.");
        }

        if (isMounted) {
          setCampaigns(Array.isArray(campaignsData.campaigns) ? campaignsData.campaigns : []);
          setNewsletters(Array.isArray(newslettersData.newsletters) ? newslettersData.newsletters : []);
          setBanners(Array.isArray(bannersData.banners) ? bannersData.banners : []);
        }

        const seoData = await getSeoContent();
        if (isMounted) {
          setSeoStats({
            missingSlugs: seoData?.stats?.missingSlugs || 0,
            missingMetaDescriptions: seoData?.stats?.missingMetaDescriptions || 0,
          });
        }
      } catch (error) {
        if (isMounted) {
          setApiError(error.message || "Failed to load marketing dashboard.");
        }
      }
    };

    loadData();

    return () => {
      isMounted = false;
    };
  }, []);

  const stats = useMemo(() => {
    const activeCampaigns = campaigns.filter((item) => item.status === "Active").length;
    const totalImpressions = banners.reduce((sum, item) => sum + Number(item.impressions || 0), 0);

    const newsletterOpenRates = newsletters
      .map((item) => item.openRate)
      .filter((value) => typeof value === "number");
    const avgOpenRate =
      newsletterOpenRates.length > 0
        ? newsletterOpenRates.reduce((sum, value) => sum + value, 0) / newsletterOpenRates.length
        : 0;

    const campaignClickRates = campaigns
      .map((item) => item.clickRate)
      .filter((value) => typeof value === "number");
    const avgConversionRate =
      campaignClickRates.length > 0
        ? campaignClickRates.reduce((sum, value) => sum + value, 0) / campaignClickRates.length
        : 0;

    return {
      activeCampaigns,
      totalImpressions,
      avgConversionRate,
      avgOpenRate,
    };
  }, [campaigns, newsletters, banners]);

  const performanceRows = useMemo(() => campaigns.slice(0, 6), [campaigns]);

  return (
    <AdminDashboardLayout adminRole="marketing_admin">
      <div className="dashboard__content">
        <div className="row pb40">
          <div className="col-lg-12">
            <div className="modern-card p30">
              <h2 className="mb-1">Marketing Dashboard</h2>
              <p className="text-muted">Campaign and performance analytics overview</p>
            </div>
          </div>
        </div>

        <div className="row g-4 mb40">
          <div className="col-sm-6 col-xxl-3">
            <div className="stat-card">
              <div>
                <div className="stat-title">Active Campaigns</div>
                <div className="stat-value">{stats.activeCampaigns}</div>
              </div>
              <div className="stat-icon bg-primary">
                <i className="fas fa-rocket"></i>
              </div>
            </div>
          </div>

          <div className="col-sm-6 col-xxl-3">
            <div className="stat-card">
              <div>
                <div className="stat-title">Banner Impressions</div>
                <div className="stat-value">{formatNumber(stats.totalImpressions)}</div>
              </div>
              <div className="stat-icon bg-success">
                <i className="fas fa-chart-line"></i>
              </div>
            </div>
          </div>

          <div className="col-sm-6 col-xxl-3">
            <div className="stat-card">
              <div>
                <div className="stat-title">Avg Click Rate</div>
                <div className="stat-value">{stats.avgConversionRate.toFixed(1)}%</div>
              </div>
              <div className="stat-icon bg-warning">
                <i className="fas fa-percentage"></i>
              </div>
            </div>
          </div>

          <div className="col-sm-6 col-xxl-3">
            <div className="stat-card">
              <div>
                <div className="stat-title">Email Open Rate</div>
                <div className="stat-value">{stats.avgOpenRate.toFixed(1)}%</div>
              </div>
              <div className="stat-icon bg-info">
                <i className="fas fa-envelope-open-text"></i>
              </div>
            </div>
          </div>

          <div className="col-sm-6 col-xxl-3">
            <div className="stat-card">
              <div>
                <div className="stat-title">SEO Issues</div>
                <div className="stat-value">{seoStats.missingSlugs + seoStats.missingMetaDescriptions}</div>
              </div>
              <div className="stat-icon bg-danger">
                <i className="fas fa-magnifying-glass-chart"></i>
              </div>
            </div>
          </div>
        </div>

        <div className="row">
          <div className="col-xl-12">
            <div className="modern-card p30">
              <div className="d-flex justify-content-between align-items-center mb20">
                <h4 className="mb-0">Recent Campaign Performance</h4>
              </div>

              {apiError && <div className="text-danger mb10">{apiError}</div>}

              <div className="table-responsive">
                <table className="table modern-table">
                  <thead>
                    <tr>
                      <th>Campaign</th>
                      <th>Type</th>
                      <th>Recipients</th>
                      <th>Open Rate</th>
                      <th>Click Rate</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {performanceRows.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="text-center text-muted">
                          No campaign data found.
                        </td>
                      </tr>
                    ) : (
                      performanceRows.map((row) => (
                        <tr key={row.id}>
                          <td>{row.name}</td>
                          <td>Email</td>
                          <td>{formatNumber(row.recipients)}</td>
                          <td>{typeof row.openRate === "number" ? `${row.openRate.toFixed(1)}%` : "N/A"}</td>
                          <td>{typeof row.clickRate === "number" ? `${row.clickRate.toFixed(1)}%` : "N/A"}</td>
                          <td>
                            <span className={`badge ${row.status === "Active" ? "bg-success" : "bg-secondary"}`}>
                              {row.status}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AdminDashboardLayout>
  );
}
