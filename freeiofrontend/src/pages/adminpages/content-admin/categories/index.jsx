import { useEffect, useMemo, useState } from "react";
import { API } from "@/Common/ServerAPI";
import AdminDashboardLayout from "../../../../components/dashboard/AdminDashboardLayout";

function displayStatus(status) {
  return String(status || "").replace(/_/g, " ").replace(/\b\w/g, (char) => char.toUpperCase());
}

export default function ContentCategories() {
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState("active");
  const [apiError, setApiError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    let isMounted = true;

    const loadCategories = async () => {
      try {
        const accessToken = localStorage.getItem("access_token");
        if (!accessToken) {
          setApiError("Please login to load categories.");
          return;
        }

        const response = await fetch(`${API.BaseUrl}/admin/content/categories`, {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        });

        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.error || data.message || "Failed to load categories");
        }

        if (isMounted) {
          setCategories(Array.isArray(data.categories) ? data.categories : []);
        }
      } catch (error) {
        if (isMounted) {
          setApiError(error.message || "Failed to load categories.");
        }
      }
    };

    loadCategories();

    return () => {
      isMounted = false;
    };
  }, []);

  const totals = useMemo(() => {
    const active = categories.filter((item) => item.status === "active").length;
    const inactive = categories.filter((item) => item.status !== "active").length;

    return {
      total: categories.length,
      active,
      inactive,
    };
  }, [categories]);

  const addCategory = async () => {
    try {
      setApiError("");
      const trimmedName = name.trim();
      if (!trimmedName) {
        setApiError("Category name is required.");
        return;
      }

      setIsSaving(true);
      const accessToken = localStorage.getItem("access_token");
      if (!accessToken) {
        throw new Error("Please login to continue.");
      }

      const response = await fetch(`${API.BaseUrl}/admin/content/categories`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          name: trimmedName,
          description: description.trim() || null,
          status,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || data.message || "Failed to create category.");
      }

      setCategories((prev) => [data.category, ...prev]);
      setName("");
      setDescription("");
      setStatus("active");
    } catch (error) {
      setApiError(error.message || "Failed to create category.");
    } finally {
      setIsSaving(false);
    }
  };

  const deleteCategory = async (categoryId) => {
    try {
      setDeletingId(categoryId);
      const accessToken = localStorage.getItem("access_token");
      if (!accessToken) {
        throw new Error("Please login to continue.");
      }

      const response = await fetch(`${API.BaseUrl}/admin/content/categories/${categoryId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || data.message || "Failed to delete category.");
      }

      setCategories((prev) => prev.filter((item) => item.id !== categoryId));
    } catch (error) {
      setApiError(error.message || "Failed to delete category.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <AdminDashboardLayout adminRole="content_admin">
      <div className="dashboard__content">
        <div className="row pb40">
          <div className="col-lg-12">
            <div className="dashboard_title_area">
              <h2>Categories</h2>
              <p className="text">Manage content categories and tags</p>
            </div>
          </div>
        </div>

        <div className="row g-4 mb30">
          <div className="col-md-4">
            <div className="modern-card p20">
              <div className="stat-title">Total Categories</div>
              <div className="stat-value">{totals.total}</div>
            </div>
          </div>
          <div className="col-md-4">
            <div className="modern-card p20">
              <div className="stat-title">Active</div>
              <div className="stat-value">{totals.active}</div>
            </div>
          </div>
          <div className="col-md-4">
            <div className="modern-card p20">
              <div className="stat-title">Inactive</div>
              <div className="stat-value">{totals.inactive}</div>
            </div>
          </div>
        </div>

        <div className="row mb30">
          <div className="col-lg-12">
            <div className="modern-card p30">
              <h4 className="mb20">Add Category</h4>
              {apiError && <div className="text-danger mb10">{apiError}</div>}

              <div className="row">
                <div className="col-md-4 mb15">
                  <label className="form-label">Name</label>
                  <input
                    className="form-control"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="Design"
                  />
                </div>

                <div className="col-md-4 mb15">
                  <label className="form-label">Description</label>
                  <input
                    className="form-control"
                    value={description}
                    onChange={(event) => setDescription(event.target.value)}
                    placeholder="Category description"
                  />
                </div>

                <div className="col-md-4 mb15">
                  <label className="form-label">Status</label>
                  <select
                    className="form-select"
                    value={status}
                    onChange={(event) => setStatus(event.target.value)}
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
              </div>

              <button className="btn btn-primary" onClick={addCategory} disabled={isSaving}>
                {isSaving ? "Adding..." : "Add Category"}
              </button>
            </div>
          </div>
        </div>

        <div className="row">
          <div className="col-lg-12">
            <div className="modern-card p30">
              <h4 className="mb20">Category List</h4>
              <div className="table-responsive">
                <table className="table modern-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Description</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {categories.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="text-center text-muted">
                          No categories found.
                        </td>
                      </tr>
                    ) : (
                      categories.map((item) => (
                        <tr key={item.id}>
                          <td>{item.name}</td>
                          <td>{item.description || "-"}</td>
                          <td>
                            <span className={`badge ${item.status === "active" ? "bg-success" : "bg-secondary"}`}>
                              {displayStatus(item.status)}
                            </span>
                          </td>
                          <td>
                            <button
                              className="btn btn-sm btn-outline-danger"
                              onClick={() => deleteCategory(item.id)}
                              disabled={deletingId === item.id}
                            >
                              {deletingId === item.id ? "Deleting..." : "Delete"}
                            </button>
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
