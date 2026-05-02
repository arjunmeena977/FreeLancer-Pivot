import { useEffect, useMemo, useState } from "react";
import AdminDashboardLayout from "../../../../components/dashboard/AdminDashboardLayout";
import {
  getSeoContent,
  getSeoSettings,
  previewSeoSlug,
  updateSeoContent,
  updateSeoSettings,
} from "../../../../services/adminMarketingApi";

const entityOptions = ["all", "blog", "cms", "project", "profile"];

export default function MarketingSeoTools() {
  const [settings, setSettings] = useState({
    siteTitle: "Freeio",
    defaultMetaDescription: "",
    robotsTxt: "",
    sitemapEnabled: true,
    robotsEnabled: true,
  });
  const [items, setItems] = useState([]);
  const [stats, setStats] = useState({ totalEntries: 0, missingSlugs: 0, missingMetaDescriptions: 0, publishedEntries: 0 });
  const [filter, setFilter] = useState("all");
  const [selectedItem, setSelectedItem] = useState(null);
  const [editor, setEditor] = useState({ slug: "", metaTitle: "", metaDescription: "", schemaJson: "" });
  const [slugPreview, setSlugPreview] = useState("");
  const [loading, setLoading] = useState(true);
  const [savingSettings, setSavingSettings] = useState(false);
  const [savingItem, setSavingItem] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadData = async () => {
    try {
      setLoading(true);
      setError("");
      const [settingsResponse, contentResponse] = await Promise.all([getSeoSettings(), getSeoContent()]);
      setSettings(settingsResponse.settings || settings);
      setItems(contentResponse.items || []);
      setStats(contentResponse.stats || stats);
    } catch (loadError) {
      setError(loadError?.response?.data?.error || loadError.message || "Failed to load SEO tools.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const filteredItems = useMemo(() => {
    if (filter === "all") return items;
    return items.filter((item) => item.entityType === filter);
  }, [filter, items]);

  const openEditor = (item) => {
    setSelectedItem(item);
    setEditor({
      slug: item.slug || "",
      metaTitle: item.metaTitle || "",
      metaDescription: item.metaDescription || "",
      schemaJson: item.schemaJson ? JSON.stringify(item.schemaJson, null, 2) : "",
    });
    setSlugPreview(item.publicUrl || "");
    setMessage("");
    setError("");
  };

  const closeEditor = () => {
    setSelectedItem(null);
    setEditor({ slug: "", metaTitle: "", metaDescription: "", schemaJson: "" });
    setSlugPreview("");
  };

  const handleSlugPreview = async (value) => {
    if (!selectedItem || !value.trim()) {
      setSlugPreview("");
      return;
    }

    try {
      const preview = await previewSeoSlug(selectedItem.entityType, value.trim());
      setSlugPreview(preview.previewUrl || "");
    } catch (previewError) {
      setSlugPreview("");
      setError(previewError?.response?.data?.error || previewError.message || "Failed to preview slug.");
    }
  };

  const saveSettings = async () => {
    try {
      setSavingSettings(true);
      setError("");
      const response = await updateSeoSettings(settings);
      setSettings(response.settings || settings);
      setMessage("SEO site settings saved.");
    } catch (saveError) {
      setError(saveError?.response?.data?.error || saveError.message || "Failed to save SEO settings.");
    } finally {
      setSavingSettings(false);
    }
  };

  const saveItem = async () => {
    if (!selectedItem) return;

    try {
      setSavingItem(true);
      setError("");
      const payload = {
        slug: editor.slug,
        metaTitle: editor.metaTitle,
        metaDescription: editor.metaDescription,
        schemaJson: editor.schemaJson ? JSON.parse(editor.schemaJson) : null,
      };
      await updateSeoContent(selectedItem.entityType, selectedItem.entityId, payload);
      await loadData();
      setMessage(`Updated SEO for ${selectedItem.title}.`);
      closeEditor();
    } catch (saveError) {
      setError(saveError?.response?.data?.error || saveError.message || "Failed to update SEO entry.");
    } finally {
      setSavingItem(false);
    }
  };

  return (
    <AdminDashboardLayout adminRole="marketing_admin">
      <div className="dashboard__content">
        <div className="row pb40">
          <div className="col-lg-12">
            <div className="modern-card p30 d-flex justify-content-between align-items-center flex-wrap gap-3">
              <div>
                <h2 className="mb-1">SEO & Meta Control</h2>
                <p className="text-muted mb-0">Manage titles, descriptions, slugs, schema, sitemap, robots, and image metadata from Marketing Admin.</p>
              </div>
              <a className="btn btn-outline-primary" href="/sitemap.xml" target="_blank" rel="noreferrer">Open Sitemap</a>
            </div>
          </div>
        </div>

        {message ? <div className="alert alert-success">{message}</div> : null}
        {error ? <div className="alert alert-danger">{error}</div> : null}

        <div className="row g-4 mb40">
          <div className="col-sm-6 col-xxl-3"><div className="stat-card"><div><div className="stat-title">Tracked Entries</div><div className="stat-value">{stats.totalEntries}</div></div><div className="stat-icon bg-primary"><i className="fas fa-globe"></i></div></div></div>
          <div className="col-sm-6 col-xxl-3"><div className="stat-card"><div><div className="stat-title">Missing Slugs</div><div className="stat-value">{stats.missingSlugs}</div></div><div className="stat-icon bg-warning"><i className="fas fa-link-slash"></i></div></div></div>
          <div className="col-sm-6 col-xxl-3"><div className="stat-card"><div><div className="stat-title">Missing Descriptions</div><div className="stat-value">{stats.missingMetaDescriptions}</div></div><div className="stat-icon bg-danger"><i className="fas fa-file-circle-xmark"></i></div></div></div>
          <div className="col-sm-6 col-xxl-3"><div className="stat-card"><div><div className="stat-title">Live Entries</div><div className="stat-value">{stats.publishedEntries}</div></div><div className="stat-icon bg-success"><i className="fas fa-rocket"></i></div></div></div>
        </div>

        <div className="row g-4">
          <div className="col-xl-4">
            <div className="modern-card p30 h-100">
              <h4 className="mb20">Site defaults</h4>
              <div className="mb15">
                <label className="form-label">Site title</label>
                <input className="form-control" value={settings.siteTitle || ""} onChange={(e) => setSettings((prev) => ({ ...prev, siteTitle: e.target.value }))} />
              </div>
              <div className="mb15">
                <label className="form-label">Default meta description</label>
                <textarea className="form-control" rows={4} value={settings.defaultMetaDescription || ""} onChange={(e) => setSettings((prev) => ({ ...prev, defaultMetaDescription: e.target.value }))} />
              </div>
              <div className="mb15">
                <label className="form-label">robots.txt</label>
                <textarea className="form-control font-monospace" rows={7} value={settings.robotsTxt || ""} onChange={(e) => setSettings((prev) => ({ ...prev, robotsTxt: e.target.value }))} />
              </div>
              <div className="form-check mb10"><input className="form-check-input" type="checkbox" checked={Boolean(settings.sitemapEnabled)} onChange={(e) => setSettings((prev) => ({ ...prev, sitemapEnabled: e.target.checked }))} id="sitemapEnabled" /><label className="form-check-label" htmlFor="sitemapEnabled">Enable sitemap.xml</label></div>
              <div className="form-check mb20"><input className="form-check-input" type="checkbox" checked={Boolean(settings.robotsEnabled)} onChange={(e) => setSettings((prev) => ({ ...prev, robotsEnabled: e.target.checked }))} id="robotsEnabled" /><label className="form-check-label" htmlFor="robotsEnabled">Enable robots.txt</label></div>
              <button className="btn btn-primary" onClick={saveSettings} disabled={savingSettings}>{savingSettings ? "Saving..." : "Save SEO Settings"}</button>
            </div>
          </div>

          <div className="col-xl-8">
            <div className="modern-card p30">
              <div className="d-flex justify-content-between align-items-center mb20 flex-wrap gap-2">
                <h4 className="mb-0">SEO content registry</h4>
                <select className="form-select w-auto" value={filter} onChange={(e) => setFilter(e.target.value)}>
                  {entityOptions.map((option) => <option key={option} value={option}>{option === "all" ? "All content" : option}</option>)}
                </select>
              </div>

              <div className="table-responsive">
                <table className="table modern-table">
                  <thead>
                    <tr>
                      <th>Type</th>
                      <th>Title</th>
                      <th>Slug</th>
                      <th>Status</th>
                      <th>Meta Description</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      <tr><td colSpan={6} className="text-center text-muted">Loading SEO inventory...</td></tr>
                    ) : filteredItems.length === 0 ? (
                      <tr><td colSpan={6} className="text-center text-muted">No SEO items found.</td></tr>
                    ) : filteredItems.map((item) => (
                      <tr key={`${item.entityType}-${item.entityId}`}>
                        <td className="text-capitalize">{item.entityType}</td>
                        <td>{item.title}</td>
                        <td>{item.slug || <span className="text-danger">Missing</span>}</td>
                        <td>{item.status}</td>
                        <td>{item.metaDescription ? `${item.metaDescription.slice(0, 70)}${item.metaDescription.length > 70 ? "..." : ""}` : <span className="text-danger">Missing</span>}</td>
                        <td><button className="btn btn-sm btn-outline-primary" onClick={() => openEditor(item)}>Edit SEO</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        {selectedItem ? (
          <div className="seo-modal">
            <div className="seo-modal-card">
              <div className="seo-modal-header">
                <h4 className="mb-0">Edit SEO: {selectedItem.title}</h4>
                <button type="button" onClick={closeEditor}>x</button>
              </div>
              <div className="seo-modal-body">
                <div className="mb15">
                  <label className="form-label">Slug</label>
                  <input className="form-control" value={editor.slug} onChange={async (e) => { const value = e.target.value; setEditor((prev) => ({ ...prev, slug: value })); await handleSlugPreview(value); }} />
                  {slugPreview ? <small className="text-muted d-block mt-1">Preview URL: {slugPreview}</small> : null}
                </div>
                <div className="mb15">
                  <label className="form-label">Meta title</label>
                  <input className="form-control" value={editor.metaTitle} onChange={(e) => setEditor((prev) => ({ ...prev, metaTitle: e.target.value }))} />
                </div>
                <div className="mb15">
                  <label className="form-label">Meta description</label>
                  <textarea className="form-control" rows={4} value={editor.metaDescription} onChange={(e) => setEditor((prev) => ({ ...prev, metaDescription: e.target.value }))} />
                </div>
                <div className="mb15">
                  <label className="form-label">Schema JSON</label>
                  <textarea className="form-control font-monospace" rows={8} value={editor.schemaJson} onChange={(e) => setEditor((prev) => ({ ...prev, schemaJson: e.target.value }))} />
                </div>
              </div>
              <div className="seo-modal-footer">
                <button className="btn btn-outline-secondary" onClick={closeEditor}>Cancel</button>
                <button className="btn btn-primary" onClick={saveItem} disabled={savingItem}>{savingItem ? "Saving..." : "Save SEO Entry"}</button>
              </div>
            </div>
          </div>
        ) : null}
      </div>

      <style>{`
        .seo-modal { position: fixed; inset: 0; background: rgba(0,0,0,.55); display:flex; justify-content:center; align-items:center; z-index:1000; padding: 16px; }
        .seo-modal-card { width:min(960px, 100%); background:#fff; border-radius:12px; overflow:hidden; box-shadow:0 24px 60px rgba(0,0,0,.22); }
        .seo-modal-header, .seo-modal-footer { display:flex; align-items:center; justify-content:space-between; padding:16px 20px; border-bottom:1px solid #eee; }
        .seo-modal-footer { border-top:1px solid #eee; border-bottom:none; justify-content:flex-end; gap:10px; }
        .seo-modal-body { padding:20px; }
        .seo-modal-header button { border:none; background:none; font-size:18px; cursor:pointer; }
      `}</style>
    </AdminDashboardLayout>
  );
}