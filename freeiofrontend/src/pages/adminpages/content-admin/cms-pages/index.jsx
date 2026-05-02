import { useEffect, useState } from "react";
import { API } from "@/Common/ServerAPI";
import AdminDashboardLayout from "../../../../components/dashboard/AdminDashboardLayout";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";

function formatDate(value) {
  if (!value) return "N/A";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "N/A";
  return date.toLocaleString();
}

export default function ContentCMSPages() {
  const [pages, setPages] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [selectedPage, setSelectedPage] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    slug: "",
    status: "Published",
    content: "",
  });
  const [apiError, setApiError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const loadPages = async () => {
      try {
        const accessToken = localStorage.getItem("access_token");
        if (!accessToken) {
          setApiError("Please login to load CMS pages.");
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

        if (isMounted) {
          setPages(Array.isArray(data.pages) ? data.pages : []);
        }
      } catch (error) {
        if (isMounted) {
          setApiError(error.message || "Failed to load CMS pages.");
        }
      }
    };

    loadPages();

    return () => {
      isMounted = false;
    };
  }, []);

  const openEditor = (page) => {
    setSelectedPage(page);
    setFormData({
      name: page.name || "",
      slug: page.slug || "",
      status: page.status || "Published",
      content: page.content || "",
    });
    setApiError("");
    setIsOpen(true);
  };

  const closeEditor = () => {
    setIsOpen(false);
    setSelectedPage(null);
  };

  const savePage = async () => {
    if (!selectedPage) return;

    try {
      setIsSaving(true);
      const accessToken = localStorage.getItem("access_token");
      if (!accessToken) {
        throw new Error("Please login to continue.");
      }

      const response = await fetch(`${API.BaseUrl}/admin/content/cms-pages/${selectedPage.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          name: formData.name.trim(),
          slug: formData.slug.trim(),
          status: formData.status,
          content: formData.content,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || data.message || "Failed to update CMS page.");
      }

      const updatedPage = data.page;
      setPages((prev) => prev.map((page) => (page.id === updatedPage.id ? updatedPage : page)));
      closeEditor();
    } catch (error) {
      setApiError(error.message || "Failed to update CMS page.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <AdminDashboardLayout adminRole="content_admin">
      <div className="dashboard__content">
        <div className="row pb40">
          <div className="col-lg-12">
            <div className="modern-card p30">
              <h2>CMS Pages</h2>
              <p className="text-muted">Manage static pages content</p>
            </div>
          </div>
        </div>

        <div className="modern-card p30">
          {apiError && <div className="text-danger mb10">{apiError}</div>}
          <table className="table modern-table">
            <thead>
              <tr>
                <th>Page</th>
                <th>Slug</th>
                <th>Updated</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {pages.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center text-muted">
                    No CMS pages found.
                  </td>
                </tr>
              ) : (
                pages.map((page) => (
                  <tr key={page.id}>
                    <td>{page.name}</td>
                    <td>{page.slug}</td>
                    <td>{formatDate(page.updated)}</td>
                    <td>
                      <span className={`badge ${page.status === "Published" ? "bg-success" : "bg-secondary"}`}>
                        {page.status}
                      </span>
                    </td>
                    <td>
                      <button
                        className="btn btn-sm btn-outline-primary"
                        onClick={() => openEditor(page)}
                      >
                        Edit
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {isOpen && (
          <div className="cms-modal">
            <div className="cms-modal-card">
              <div className="cms-modal-header">
                <h4>Edit: {selectedPage?.name}</h4>
                <button onClick={closeEditor}>x</button>
              </div>

              <div className="cms-modal-body">
                <div className="row mb15">
                  <div className="col-md-6 mb10">
                    <label className="form-label">Page Name</label>
                    <input
                      className="form-control"
                      value={formData.name}
                      onChange={(event) =>
                        setFormData((prev) => ({ ...prev, name: event.target.value }))
                      }
                    />
                  </div>

                  <div className="col-md-6 mb10">
                    <label className="form-label">Slug</label>
                    <input
                      className="form-control"
                      value={formData.slug}
                      onChange={(event) =>
                        setFormData((prev) => ({ ...prev, slug: event.target.value }))
                      }
                    />
                  </div>

                  <div className="col-md-6 mb10">
                    <label className="form-label">Status</label>
                    <select
                      className="form-select"
                      value={formData.status}
                      onChange={(event) =>
                        setFormData((prev) => ({ ...prev, status: event.target.value }))
                      }
                    >
                      <option value="Published">Published</option>
                      <option value="Draft">Draft</option>
                    </select>
                  </div>
                </div>

                <ReactQuill
                  theme="snow"
                  value={formData.content}
                  onChange={(value) => setFormData((prev) => ({ ...prev, content: value }))}
                  style={{ height: 300 }}
                />
              </div>

              <div className="cms-modal-footer">
                <button className="btn btn-outline-secondary" onClick={closeEditor}>
                  Cancel
                </button>
                <button className="btn btn-primary" onClick={savePage} disabled={isSaving}>
                  {isSaving ? "Saving..." : "Save"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      <style>{`
        .cms-modal {
          position: fixed;
          inset: 0;
          background: rgba(0, 0, 0, 0.6);
          display: flex;
          justify-content: center;
          align-items: center;
          z-index: 1000;
          padding: 16px;
        }

        .cms-modal-card {
          background: #fff;
          width: min(1000px, 100%);
          border-radius: 8px;
          overflow: hidden;
        }

        .cms-modal-header,
        .cms-modal-footer {
          padding: 15px 20px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-bottom: 1px solid #eee;
        }

        .cms-modal-footer {
          margin-top: 20px;
          border-top: 1px solid #eee;
          border-bottom: none;
          justify-content: flex-end;
          gap: 10px;
        }

        .cms-modal-body {
          padding: 20px;
        }

        .cms-modal-header button {
          border: none;
          background: none;
          font-size: 18px;
          cursor: pointer;
        }
      `}</style>
    </AdminDashboardLayout>
  );
}
