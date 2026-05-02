import { useEffect, useMemo, useState } from "react";
import { API } from "@/Common/ServerAPI";
import AdminDashboardLayout from "../../../../components/dashboard/AdminDashboardLayout";

function formatNumber(value) {
  return Number(value || 0).toLocaleString();
}

function getCtr(clicks, impressions) {
  if (!impressions) return 0;
  return (Number(clicks || 0) / Number(impressions || 0)) * 100;
}

export default function MarketingAnalytics() {
  const [campaigns, setCampaigns] = useState([]);
  const [newsletters, setNewsletters] = useState([]);
  const [banners, setBanners] = useState([]);
  const [apiError, setApiError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const loadData = async () => {
      try {
        const accessToken = localStorage.getItem("access_token");
        if (!accessToken) {
          setApiError("Please login to load analytics.");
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
      } catch (error) {
        if (isMounted) {
          setApiError(error.message || "Failed to load analytics.");
        }
      }
    };

    loadData();

    return () => {
      isMounted = false;
    };
  }, []);

  const metrics = useMemo(() => {
    const totalImpressions = banners.reduce((sum, item) => sum + Number(item.impressions || 0), 0);
    const totalClicks = banners.reduce((sum, item) => sum + Number(item.clicks || 0), 0);

    const newsletterConversions = newsletters.filter((item) => item.status === "Sent").length;
    const campaignConversions = campaigns.filter((item) => item.status === "Completed").length;
    const conversions = newsletterConversions + campaignConversions;

    const avgCtr = getCtr(totalClicks, totalImpressions);

    const channelTotal = campaigns.length + newsletters.length + banners.length;
    const channelBreakdown = [
      {
        name: "Campaigns",
        value: campaigns.length,
      },
      {
        name: "Newsletters",
        value: newsletters.length,
      },
      {
        name: "Banners",
        value: banners.length,
      },
    ].map((channel) => ({
      ...channel,
      percent: channelTotal > 0 ? (channel.value / channelTotal) * 100 : 0,
    }));

    return {
      totalImpressions,
      totalClicks,
      avgCtr,
      conversions,
      channelBreakdown,
    };
  }, [campaigns, newsletters, banners]);

  const performanceRows = useMemo(() => {
    const bannerRows = banners.slice(0, 3).map((item) => ({
      id: item.id,
      name: item.title,
      channel: "Banner",
      impressions: Number(item.impressions || 0),
      clicks: Number(item.clicks || 0),
      ctr: getCtr(item.clicks, item.impressions),
      conversions: 0,
      status: item.status,
    }));

    const campaignRows = campaigns.slice(0, 3).map((item) => ({
      id: item.id,
      name: item.name,
      channel: "Email",
      impressions: Number(item.recipients || 0),
      clicks: Number((Number(item.clickRate || 0) / 100) * Number(item.recipients || 0)),
      ctr: Number(item.clickRate || 0),
      conversions: item.status === "Completed" ? 1 : 0,
      status: item.status,
    }));

    return [...campaignRows, ...bannerRows];
  }, [campaigns, banners]);

  return (
    <AdminDashboardLayout adminRole="marketing_admin">
      <div className="dashboard__content">
        <div className="row pb40">
          <div className="col-lg-12">
            <div className="modern-card p30">
              <h2 className="mb-1">Analytics</h2>
              <p className="text-muted">Track and analyze marketing performance across all channels</p>
            </div>
          </div>
        </div>

        <div className="row g-4 mb40">
          <div className="col-sm-6 col-xxl-3">
            <div className="stat-card">
              <div>
                <div className="stat-title">Total Impressions</div>
                <div className="stat-value">{formatNumber(metrics.totalImpressions)}</div>
              </div>
              <div className="stat-icon bg-primary">
                <i className="fas fa-eye"></i>
              </div>
            </div>
          </div>

          <div className="col-sm-6 col-xxl-3">
            <div className="stat-card">
              <div>
                <div className="stat-title">Total Clicks</div>
                <div className="stat-value">{formatNumber(metrics.totalClicks)}</div>
              </div>
              <div className="stat-icon bg-success">
                <i className="fas fa-mouse-pointer"></i>
              </div>
            </div>
          </div>

          <div className="col-sm-6 col-xxl-3">
            <div className="stat-card">
              <div>
                <div className="stat-title">Avg CTR</div>
                <div className="stat-value">{metrics.avgCtr.toFixed(1)}%</div>
              </div>
              <div className="stat-icon bg-warning">
                <i className="fas fa-percentage"></i>
              </div>
            </div>
          </div>

          <div className="col-sm-6 col-xxl-3">
            <div className="stat-card">
              <div>
                <div className="stat-title">Conversions</div>
                <div className="stat-value">{metrics.conversions}</div>
              </div>
              <div className="stat-icon bg-info">
                <i className="fas fa-check-circle"></i>
              </div>
            </div>
          </div>
        </div>

        <div className="row mb40">
          <div className="col-xl-8">
            <div className="modern-card p30 h-100">
              <div className="d-flex justify-content-between align-items-center mb20">
                <h4 className="mb-0">Traffic Overview</h4>
              </div>

              <div
                className="d-flex flex-column justify-content-center"
                style={{ minHeight: 280, border: "1px dashed #e5e7eb", borderRadius: 12, padding: 20 }}
              >
                <div className="d-flex justify-content-between mb10">
                  <span>Total Impressions</span>
                  <strong>{formatNumber(metrics.totalImpressions)}</strong>
                </div>
                <div className="d-flex justify-content-between mb10">
                  <span>Total Clicks</span>
                  <strong>{formatNumber(metrics.totalClicks)}</strong>
                </div>
                <div className="d-flex justify-content-between">
                  <span>Average CTR</span>
                  <strong>{metrics.avgCtr.toFixed(1)}%</strong>
                </div>
              </div>
            </div>
          </div>

          <div className="col-xl-4">
            <div className="modern-card p30 h-100">
              <h4 className="mb20">Channel Breakdown</h4>

              <ul className="list-unstyled mb-0">
                {metrics.channelBreakdown.map((item) => (
                  <li key={item.name} className="d-flex justify-content-between mb15">
                    <span>{item.name}</span>
                    <strong>{item.percent.toFixed(1)}%</strong>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="row">
          <div className="col-xl-12">
            <div className="modern-card p30">
              <div className="d-flex justify-content-between align-items-center mb20">
                <h4 className="mb-0">Campaign Performance</h4>
              </div>

              {apiError && <div className="text-danger mb10">{apiError}</div>}

              <div className="table-responsive">
                <table className="table modern-table">
                  <thead>
                    <tr>
                      <th>Campaign</th>
                      <th>Channel</th>
                      <th>Impressions</th>
                      <th>Clicks</th>
                      <th>CTR</th>
                      <th>Conversions</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {performanceRows.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="text-center text-muted">
                          No analytics data found.
                        </td>
                      </tr>
                    ) : (
                      performanceRows.map((row) => (
                        <tr key={row.id}>
                          <td>{row.name}</td>
                          <td>{row.channel}</td>
                          <td>{formatNumber(row.impressions)}</td>
                          <td>{formatNumber(row.clicks)}</td>
                          <td className={row.ctr >= 10 ? "text-success" : "text-warning"}>{row.ctr.toFixed(1)}%</td>
                          <td>{row.conversions}</td>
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
