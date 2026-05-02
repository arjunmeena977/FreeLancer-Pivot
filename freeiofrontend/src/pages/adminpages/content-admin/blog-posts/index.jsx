import { useEffect, useMemo, useState } from "react";
import { API } from "@/Common/ServerAPI";
import AdminDashboardLayout from "../../../../components/dashboard/AdminDashboardLayout";

const statusOptions = ["All Status", "Published", "Draft", "Pending Review"];

const statusBadgeClass = (status) => {
  switch (status) {
    case "Published":
      return "bg-success";
    case "Draft":
      return "bg-warning";
    case "Pending Review":
      return "bg-info";
    default:
      return "bg-secondary";
  }
};

const actionConfig = (status) => {
  switch (status) {
    case "Published":
      return { label: "View", className: "btn-outline-success" };
    case "Draft":
      return { label: "Continue", className: "btn-outline-secondary" };
    case "Pending Review":
      return { label: "Review", className: "btn-outline-primary" };
    default:
      return { label: "Edit", className: "btn-outline-primary" };
  }
};

const formatNumber = (value) => {
  if (typeof value !== "number") return "N/A";
  return value.toLocaleString();
};

export default function ContentBlogPosts() {
  const [posts, setPosts] = useState([]);
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [apiError, setApiError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    author: "",
    category: "",
    status: "Draft",
    published: "",
    views: "",
  });
  const [formErrors, setFormErrors] = useState({});

  useEffect(() => {
    let isMounted = true;

    const loadPosts = async () => {
      try {
        const accessToken = localStorage.getItem("access_token");
        if (!accessToken) {
          setApiError("Please login to load blog posts.");
          return;
        }

        const response = await fetch(`${API.BaseUrl}/admin/content/blog-posts`, {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        });
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || data.message || "Failed to load blog posts");
        }

        if (isMounted && Array.isArray(data.posts)) {
          setPosts(data.posts);
        }
      } catch (error) {
        if (isMounted) {
          setApiError(error.message || "Failed to load blog posts.");
        }
      }
    };

    loadPosts();

    return () => {
      isMounted = false;
    };
  }, []);

  const filteredPosts = useMemo(() => {
    if (statusFilter === "All Status") {
      return posts;
    }
    return posts.filter((post) => post.status === statusFilter);
  }, [posts, statusFilter]);

  const totals = useMemo(() => {
    const total = posts.length;
    const published = posts.filter((post) => post.status === "Published").length;
    const drafts = posts.filter((post) => post.status === "Draft").length;
    const pending = posts.filter((post) => post.status === "Pending Review").length;

    return {
      total,
      published,
      drafts,
      pending,
    };
  }, [posts]);

  const resetForm = () => {
    setFormData({
      title: "",
      author: "",
      category: "",
      status: "Draft",
      published: "",
      views: "",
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
    const viewsValue = Number(formData.views);

    if (!formData.title.trim()) {
      errors.title = "Title is required.";
    }
    if (!formData.author.trim()) {
      errors.author = "Author is required.";
    }
    if (!formData.category.trim()) {
      errors.category = "Category is required.";
    }
    if (formData.views && (!Number.isFinite(viewsValue) || viewsValue < 0)) {
      errors.views = "Views must be 0 or greater.";
    }

    return errors;
  };

  const handleCreatePost = async (event) => {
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

      const response = await fetch(`${API.BaseUrl}/admin/content/blog-posts`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          title: formData.title.trim(),
          author: formData.author.trim(),
          category: formData.category.trim(),
          status: formData.status,
          published: formData.published.trim() || null,
          views: formData.views === "" ? null : Number(formData.views),
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || data.message || "Failed to create blog post.");
      }

      const createdPost = data.post || data.data || data;
      setPosts((prev) => [createdPost, ...prev]);
      setIsModalOpen(false);
      resetForm();
    } catch (error) {
      setFormErrors((prev) => ({
        ...prev,
        api: error.message || "Failed to create blog post.",
      }));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <AdminDashboardLayout adminRole="content_admin">
      <div className="dashboard__content">
        {/* Header */}
        <div className="row pb40">
          <div className="col-lg-12">
            <div className="modern-card p30 d-flex justify-content-between align-items-center">
              <div>
                <h2 className="mb-1">Blog Posts</h2>
                <p className="text-muted mb-0">
                  Create, edit, publish, and manage blog content
                </p>
              </div>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setIsModalOpen(true)}
              >
                + New Blog Post
              </button>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="row g-4 mb40">
          <div className="col-sm-6 col-xxl-3">
            <div className="stat-card">
              <div>
                <div className="stat-title">Total Posts</div>
                <div className="stat-value">{totals.total}</div>
              </div>
              <div className="stat-icon bg-primary">
                <i className="fas fa-blog"></i>
              </div>
            </div>
          </div>

          <div className="col-sm-6 col-xxl-3">
            <div className="stat-card">
              <div>
                <div className="stat-title">Published</div>
                <div className="stat-value">{totals.published}</div>
              </div>
              <div className="stat-icon bg-success">
                <i className="fas fa-check-circle"></i>
              </div>
            </div>
          </div>

          <div className="col-sm-6 col-xxl-3">
            <div className="stat-card">
              <div>
                <div className="stat-title">Drafts</div>
                <div className="stat-value">{totals.drafts}</div>
              </div>
              <div className="stat-icon bg-warning">
                <i className="fas fa-edit"></i>
              </div>
            </div>
          </div>

          <div className="col-sm-6 col-xxl-3">
            <div className="stat-card">
              <div>
                <div className="stat-title">Pending Review</div>
                <div className="stat-value">{totals.pending}</div>
              </div>
              <div className="stat-icon bg-danger">
                <i className="fas fa-hourglass-half"></i>
              </div>
            </div>
          </div>
        </div>

        {/* Blog Posts Table */}
        <div className="row">
          <div className="col-xl-12">
            <div className="modern-card p30">
              <div className="d-flex justify-content-between align-items-center mb20">
                <h4 className="mb-0">Blog Post List</h4>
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
                      <th>Author</th>
                      <th>Category</th>
                      <th>Status</th>
                      <th>Published</th>
                      <th>Views</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredPosts.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="text-center text-muted">
                          No posts found for this status.
                        </td>
                      </tr>
                    ) : (
                      filteredPosts.map((post) => {
                        const action = actionConfig(post.status);
                        return (
                          <tr key={post.id}>
                            <td>{post.title}</td>
                            <td>{post.author}</td>
                            <td>{post.category}</td>
                            <td>
                              <span className={`badge ${statusBadgeClass(post.status)}`}>
                                {post.status}
                              </span>
                            </td>
                            <td>{post.published || "N/A"}</td>
                            <td>{formatNumber(post.views)}</td>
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
        <div className="blog-modal">
          <div className="blog-modal-card">
            <div className="blog-modal-header">
              <h4 className="mb-0">Add Blog Post</h4>
              <button type="button" onClick={closeModal}>
                x
              </button>
            </div>

            <form onSubmit={handleCreatePost}>
              <div className="blog-modal-body">
                <div className="row">
                  <div className="col-md-6 mb15">
                    <label className="form-label">Title</label>
                    <input
                      type="text"
                      className="form-control"
                      name="title"
                      value={formData.title}
                      onChange={handleChange}
                      placeholder="How to Succeed as a Freelancer"
                    />
                    {formErrors.title && (
                      <small className="text-danger">{formErrors.title}</small>
                    )}
                  </div>

                  <div className="col-md-6 mb15">
                    <label className="form-label">Author</label>
                    <input
                      type="text"
                      className="form-control"
                      name="author"
                      value={formData.author}
                      onChange={handleChange}
                      placeholder="admin"
                    />
                    {formErrors.author && (
                      <small className="text-danger">{formErrors.author}</small>
                    )}
                  </div>

                  <div className="col-md-6 mb15">
                    <label className="form-label">Category</label>
                    <input
                      type="text"
                      className="form-control"
                      name="category"
                      value={formData.category}
                      onChange={handleChange}
                      placeholder="Freelancing"
                    />
                    {formErrors.category && (
                      <small className="text-danger">{formErrors.category}</small>
                    )}
                  </div>

                  <div className="col-md-6 mb15">
                    <label className="form-label">Status</label>
                    <select
                      className="form-select"
                      name="status"
                      value={formData.status}
                      onChange={handleChange}
                    >
                      <option value="Published">Published</option>
                      <option value="Draft">Draft</option>
                      <option value="Pending Review">Pending Review</option>
                    </select>
                  </div>

                  <div className="col-md-6 mb15">
                    <label className="form-label">Published</label>
                    <input
                      type="text"
                      className="form-control"
                      name="published"
                      value={formData.published}
                      onChange={handleChange}
                      placeholder="Today"
                    />
                  </div>

                  <div className="col-md-6 mb15">
                    <label className="form-label">Views</label>
                    <input
                      type="number"
                      min="0"
                      className="form-control"
                      name="views"
                      value={formData.views}
                      onChange={handleChange}
                      placeholder="1240"
                    />
                    {formErrors.views && (
                      <small className="text-danger">{formErrors.views}</small>
                    )}
                  </div>
                </div>
                {formErrors.api && (
                  <div className="text-danger mt10">{formErrors.api}</div>
                )}
              </div>

              <div className="blog-modal-footer">
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={closeModal}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={isSaving}>
                  {isSaving ? "Adding..." : "Add Blog Post"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style>{`
        .blog-modal {
          position: fixed;
          inset: 0;
          background: rgba(0, 0, 0, 0.6);
          display: flex;
          justify-content: center;
          align-items: center;
          z-index: 1000;
          padding: 16px;
        }

        .blog-modal-card {
          background: #fff;
          width: min(920px, 100%);
          border-radius: 10px;
          overflow: hidden;
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.2);
        }

        .blog-modal-header,
        .blog-modal-footer {
          padding: 16px 20px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-bottom: 1px solid #eee;
        }

        .blog-modal-footer {
          border-top: 1px solid #eee;
          border-bottom: none;
          justify-content: flex-end;
          gap: 10px;
        }

        .blog-modal-body {
          padding: 20px;
        }

        .blog-modal-header button {
          border: none;
          background: none;
          font-size: 18px;
          cursor: pointer;
        }
      `}</style>
    </AdminDashboardLayout>
  );
}
