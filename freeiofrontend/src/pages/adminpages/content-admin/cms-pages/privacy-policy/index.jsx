import { useEffect, useState } from "react";
import { API } from "@/Common/ServerAPI";
import AdminDashboardLayout from "../../../../../components/dashboard/AdminDashboardLayout";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";

export default function PrivacyPolicy() {
  const [page, setPage] = useState(null);
  const [content, setContent] = useState("");
  const [status, setStatus] = useState("Published");
  const [apiError, setApiError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const loadPage = async () => {
      try {
        const accessToken = localStorage.getItem("access_token");
        if (!accessToken) {
          setApiError("Please login to load this page.");
          return;
        }

        const response = await fetch(`${API.BaseUrl}/admin/content/cms-pages`, {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        });

        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.error || data.message || "Failed to load CMS pages");
        }

        const pages = Array.isArray(data.pages) ? data.pages : [];
        const current = pages.find((item) => item.slug === "/privacy-policy") || null;

        if (isMounted) {
          setPage(current);
          setContent(current?.content || "");
          setStatus(current?.status || "Published");
        }
      } catch (error) {
        if (isMounted) {
          setApiError(error.message || "Failed to load page.");
        }
      }
    };

    loadPage();

    return () => {
      isMounted = false;
    };
  }, []);

  const savePage = async () => {
    if (!page) return;

    try {
      setIsSaving(true);
      const accessToken = localStorage.getItem("access_token");
      if (!accessToken) {
        throw new Error("Please login to continue.");
      }

      const response = await fetch(`${API.BaseUrl}/admin/content/cms-pages/${page.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          name: page.name,
          slug: page.slug,
          status,
          content,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || data.message || "Failed to update page.");
      }

      setPage(data.page);
    } catch (error) {
      setApiError(error.message || "Failed to update page.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <AdminDashboardLayout adminRole="content_admin">
      <div className="dashboard__content">
        <div className="modern-card p30">
          <h2 className="mb-1">Privacy Policy</h2>
          <p className="text-muted">Manage and update the privacy policy content</p>

          {apiError && <div className="text-danger mb10">{apiError}</div>}

          {!page ? (
            <p className="text-muted">Privacy policy page not found.</p>
          ) : (
            <>
              <div className="row mb15">
                <div className="col-md-4">
                  <label className="form-label">Status</label>
                  <select
                    className="form-select"
                    value={status}
                    onChange={(event) => setStatus(event.target.value)}
                  >
                    <option value="Published">Published</option>
                    <option value="Draft">Draft</option>
                  </select>
                </div>
              </div>

              <ReactQuill theme="snow" value={content} onChange={setContent} style={{ height: 300 }} />

              <div className="mt30">
                <button className="btn btn-primary" onClick={savePage} disabled={isSaving}>
                  {isSaving ? "Saving..." : "Save Privacy Policy"}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </AdminDashboardLayout>
  );
}
