import { useEffect, useMemo, useState } from "react";
import { API } from "@/Common/ServerAPI";
import AdminDashboardLayout from "../../../../components/dashboard/AdminDashboardLayout";

export default function ContentAdminDashboard() {
  const [posts, setPosts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [apiError, setApiError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const loadData = async () => {
      try {
        const accessToken = localStorage.getItem("access_token");
        if (!accessToken) {
          setApiError("Please login to load dashboard data.");
          return;
        }

        const [postsRes, categoriesRes] = await Promise.all([
          fetch(`${API.BaseUrl}/admin/content/blog-posts`, {
            headers: { Authorization: `Bearer ${accessToken}` },
          }),
          fetch(`${API.BaseUrl}/admin/content/categories`, {
            headers: { Authorization: `Bearer ${accessToken}` },
          }),
        ]);

        const postsData = await postsRes.json();
        const categoriesData = await categoriesRes.json();

        if (!postsRes.ok) {
          throw new Error(postsData.error || postsData.message || "Failed to load blog posts.");
        }
        if (!categoriesRes.ok) {
          throw new Error(categoriesData.error || categoriesData.message || "Failed to load categories.");
        }

        if (isMounted) {
          setPosts(Array.isArray(postsData.posts) ? postsData.posts : []);
          setCategories(Array.isArray(categoriesData.categories) ? categoriesData.categories : []);
        }
      } catch (error) {
        if (isMounted) {
          setApiError(error.message || "Failed to load content dashboard.");
        }
      }
    };

    loadData();

    return () => {
      isMounted = false;
    };
  }, []);

  const stats = useMemo(() => {
    const pendingReviews = posts.filter((item) => item.status === "Pending Review").length;
    const published = posts.filter((item) => item.status === "Published").length;
    const drafts = posts.filter((item) => item.status === "Draft").length;
    const activeCategories = categories.filter((item) => item.status === "active").length;

    return {
      pendingReviews,
      published,
      drafts,
      activeCategories,
    };
  }, [posts, categories]);

  const recentPosts = useMemo(() => posts.slice(0, 6), [posts]);

  return (
    <AdminDashboardLayout adminRole="content_admin">
      <div className="dashboard__content">
        <div className="row pb40">
          <div className="col-lg-12">
            <div className="modern-card p30">
              <h2 className="mb-1">Content Dashboard</h2>
              <p className="text-muted">Content management and publishing overview</p>
            </div>
          </div>
        </div>

        <div className="row g-4 mb40">
          <div className="col-sm-6 col-xxl-3">
            <div className="stat-card">
              <div>
                <div className="stat-title">Pending Reviews</div>
                <div className="stat-value">{stats.pendingReviews}</div>
              </div>
              <div className="stat-icon bg-danger">
                <i className="fas fa-hourglass-half"></i>
              </div>
            </div>
          </div>

          <div className="col-sm-6 col-xxl-3">
            <div className="stat-card">
              <div>
                <div className="stat-title">Published</div>
                <div className="stat-value">{stats.published}</div>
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
                <div className="stat-value">{stats.drafts}</div>
              </div>
              <div className="stat-icon bg-warning">
                <i className="fas fa-flag"></i>
              </div>
            </div>
          </div>

          <div className="col-sm-6 col-xxl-3">
            <div className="stat-card">
              <div>
                <div className="stat-title">Active Categories</div>
                <div className="stat-value">{stats.activeCategories}</div>
              </div>
              <div className="stat-icon bg-info">
                <i className="fas fa-layer-group"></i>
              </div>
            </div>
          </div>
        </div>

        <div className="row">
          <div className="col-xl-12">
            <div className="modern-card p30">
              <div className="d-flex justify-content-between align-items-center mb20">
                <h4 className="mb-0">Recent Blog Submissions</h4>
              </div>

              {apiError && <div className="text-danger mb10">{apiError}</div>}

              <div className="table-responsive">
                <table className="table modern-table">
                  <thead>
                    <tr>
                      <th>Type</th>
                      <th>Title</th>
                      <th>Author</th>
                      <th>Category</th>
                      <th>Status</th>
                      <th>Views</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentPosts.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="text-center text-muted">
                          No content submissions found.
                        </td>
                      </tr>
                    ) : (
                      recentPosts.map((post) => (
                        <tr key={post.id}>
                          <td>
                            <span className="badge bg-info">Blog</span>
                          </td>
                          <td>{post.title}</td>
                          <td>{post.author}</td>
                          <td>{post.category}</td>
                          <td>
                            <span
                              className={`badge ${
                                post.status === "Published"
                                  ? "bg-success"
                                  : post.status === "Pending Review"
                                    ? "bg-warning"
                                    : "bg-secondary"
                              }`}
                            >
                              {post.status}
                            </span>
                          </td>
                          <td>{typeof post.views === "number" ? post.views.toLocaleString() : "N/A"}</td>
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
