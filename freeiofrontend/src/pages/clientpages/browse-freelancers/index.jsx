import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import ClientDashboardLayout from "@/components/dashboard/ClientDashboardLayout";
import MobileNavigation2 from "@/components/header/MobileNavigation2";
import MetaComponent from "@/components/common/MetaComponent";
import { browseFreelancers } from "@/services/clientApi";

const metadata = {
  title: "Freeio - Browse Freelancers",
};

export default function BrowseFreelancers() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [freelancers, setFreelancers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    const loadFreelancers = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await browseFreelancers();

        // Backend returns { success, data }
        const list = Array.isArray(response?.data)
          ? response.data
          : Array.isArray(response)
          ? response
          : [];

        if (!cancelled) {
          setFreelancers(list);
          setLoading(false);
        }
      } catch (err) {
        console.error("[BrowseFreelancers] Failed to load freelancers:", err);
        if (!cancelled) {
          setError(err.response?.data?.error || err.message || "Failed to load freelancers");
          setFreelancers([]);
          setLoading(false);
        }
      }
    };

    loadFreelancers();
    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = freelancers.filter((f) => {
    const safeName = String(f?.name || "");
    const safeTitle = String(f?.title || "");
    const safeSkills = Array.isArray(f?.skills) ? f.skills : [];

    const matchesSearch =
      safeName.toLowerCase().includes(search.toLowerCase()) ||
      safeTitle.toLowerCase().includes(search.toLowerCase()) ||
      safeSkills.some((s) => String(s).toLowerCase().includes(search.toLowerCase()));

    const matchesCategory = category === "all" || safeSkills.includes(category);
    return matchesSearch && matchesCategory;
  });

  return (
    <>
      <MetaComponent meta={metadata} />
      <MobileNavigation2 />

      <ClientDashboardLayout>
        <div className="container-fluid py-4">
          {/* PAGE TITLE */}
          <div className="mb-4">
            <h1 className="h3 mb-1">Browse Freelancers</h1>
            <p className="text-muted">Search, filter and explore freelancer profiles.</p>
          </div>

          {/* SEARCH + FILTERS */}
          <div className="card p-3 shadow-sm mb-4">
            <div className="row g-3">
              <div className="col-md-6">
                <input
                  type="text"
                  className="form-control"
                  placeholder="Search freelancers by name or skill..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              <div className="col-md-3">
                <select
                  className="form-select"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  <option value="all">All Categories</option>
                  <option value="UI Design">UI Design</option>
                  <option value="React">React</option>
                  <option value="SEO">SEO</option>
                </select>
              </div>

              <div className="col-md-3">
                <button className="btn btn-dark w-100">Apply Filters</button>
              </div>
            </div>
          </div>

          {/* FREELANCER LIST */}
          <div className="row g-4">
            {loading ? (
              <div className="col-12">
                <div className="alert alert-light text-center">
                  <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading...</span>
                  </div>
                  <p className="mt-2 mb-0">Loading freelancers...</p>
                </div>
              </div>
            ) : error ? (
              <div className="col-12">
                <div className="alert alert-danger text-center">
                  <strong>Error:</strong> {error}
                </div>
              </div>
            ) : filtered.length === 0 ? (
              <div className="col-12">
                <div className="alert alert-light text-center">
                  {freelancers.length === 0 
                    ? "No freelancers found. Check back later!" 
                    : "No freelancers match your search."}
                </div>
              </div>
            ) : (
              filtered.map((f) => (
                <div className="col-md-4" key={f.id}>
                  <div className="card shadow-sm h-100">
                    <div className="card-body">
                      <div className="d-flex align-items-center mb-3">
                        <img
                          src={f.image}
                          alt={f.name}
                          className="rounded-circle me-3"
                          width="64"
                          height="64"
                        />
                        <div>
                          <h5 className="mb-0">{f.name}</h5>
                          <small className="text-muted">{f.title}</small>
                          <div className="mt-1 d-flex flex-wrap gap-1">
                            {f.is_top_ten_percent && (
                              <span className="badge bg-warning text-dark">Top 10%</span>
                            )}
                            {f.passed_assessments > 0 && (
                              <span className="badge bg-success">Certified</span>
                            )}
                            {f.trusted && (
                              <span className="badge bg-primary">Trusted</span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="mb-2">
                        <strong>Skills:</strong>
                        <div className="mt-1">
                          {f.skills.map((skill, idx) => (
                            <span className="badge bg-light text-dark me-1" key={idx}>
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>

                      <p className="mb-1">
                        ⭐ <strong>{f.rating}</strong> Rating
                      </p>

                      <p className="mb-3">
                        💲 <strong>${f.price}/hr</strong>
                      </p>

                      {(f.passed_assessments > 0 || f.skill_certificates > 0) && (
                        <p className="mb-3 text-muted small">
                          Exams Passed: <strong>{f.passed_assessments || 0}</strong>
                          {" · "}
                          Assessment Certificates: <strong>{f.skill_certificates || 0}</strong>
                        </p>
                      )}

                      <Link
                        to={`/freelancers/${f.id}`}
                        className="btn btn-outline-dark w-100"
                      >
                        View Profile
                      </Link>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </ClientDashboardLayout>
    </>
  );
}
