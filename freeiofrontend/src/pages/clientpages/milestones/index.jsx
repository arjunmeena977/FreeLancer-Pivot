import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import ClientDashboardLayout from "@/components/dashboard/ClientDashboardLayout";
import MobileNavigation2 from "@/components/header/MobileNavigation2";
import MetaComponent from "@/components/common/MetaComponent";
import MilestoneManagement from "@/components/milestones/MilestoneManagement";
import MilestoneTracker from "@/components/milestones/MilestoneTracker";
import { getMilestones } from "@/services/milestoneService";
import "@/components/milestones/milestones-page.css";

const metadata = {
  title: "Freeio - Milestones",
};

export default function Milestones() {
  const [searchParams, setSearchParams] = useSearchParams();
  const projectId = useMemo(
    () => searchParams.get("projectId") || "",
    [searchParams]
  );
  const [projectIdInput, setProjectIdInput] = useState(projectId);
  const [milestones, setMilestones] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("manage");

  const refreshMilestones = useCallback(async () => {
    if (!projectId) return;
    setIsLoading(true);
    try {
      const data = await getMilestones(projectId);
      setMilestones(data || []);
    } finally {
      setIsLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    refreshMilestones();
  }, [refreshMilestones]);

  const applyProjectId = (e) => {
    e.preventDefault();
    const next = projectIdInput.trim();
    if (!next) {
      setSearchParams({});
      return;
    }
    setSearchParams({ projectId: next });
  };

  return (
    <>
      <MetaComponent meta={metadata} />
      <MobileNavigation2 />

      <ClientDashboardLayout>
        <div className="container-fluid py-4 milestones-page">
          {/* Page Header */}
          <div className="milestones-page-header">
            <div className="d-flex align-items-center gap-3 mb-2">
              <div className="milestones-page-icon">
                <i className="flaticon-checklist" />
              </div>
              <div>
                <h1 className="h3 mb-0 fw-bold">Milestones</h1>
                <p className="text-muted mb-0 mt-1">
                  Create milestones, track progress, approve submissions &amp;
                  release payments.
                </p>
              </div>
            </div>
          </div>

          {/* Project Selector Card */}
          <div className="milestones-project-card">
            <div className="milestones-project-card-inner">
              <div className="milestones-project-card-icon">
                <svg
                  width="24"
                  height="24"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
              </div>
              <form
                className="milestones-project-form"
                onSubmit={applyProjectId}
              >
                <div className="milestones-project-input-wrap">
                  <label className="form-label fw-600 mb-1">Project ID</label>
                  <input
                    className="form-control form-control-lg"
                    value={projectIdInput}
                    onChange={(e) => setProjectIdInput(e.target.value)}
                    placeholder="Enter or paste project UUID..."
                  />
                </div>
                <div className="milestones-project-actions">
                  <button className="ud-btn btn-thm" type="submit">
                    Load Project
                  </button>
                  <button
                    className="ud-btn btn-white2"
                    type="button"
                    onClick={refreshMilestones}
                    disabled={!projectId || isLoading}
                  >
                    {isLoading ? (
                      <span
                        className="spinner-border spinner-border-sm me-1"
                        role="status"
                      />
                    ) : (
                      <i className="fa fa-refresh me-1" />
                    )}
                    Refresh
                  </button>
                </div>
              </form>
            </div>
          </div>

          {!projectId ? (
            <div className="milestones-empty-state">
              <div className="milestones-empty-icon">
                <svg
                  width="64"
                  height="64"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="1.5"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
                  />
                </svg>
              </div>
              <h4>No Project Selected</h4>
              <p>Enter a Project ID above to view and manage milestones.</p>
            </div>
          ) : (
            <>
              {/* Tab Navigation */}
              <div className="milestones-tabs">
                <button
                  className={`milestones-tab ${activeTab === "manage" ? "active" : ""}`}
                  onClick={() => setActiveTab("manage")}
                >
                  <svg
                    width="18"
                    height="18"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                    />
                  </svg>
                  Manage
                </button>
                <button
                  className={`milestones-tab ${activeTab === "track" ? "active" : ""}`}
                  onClick={() => setActiveTab("track")}
                >
                  <svg
                    width="18"
                    height="18"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
                    />
                  </svg>
                  Track &amp; Payments
                </button>
              </div>

              {/* Tab Content */}
              <div className="milestones-tab-content">
                {activeTab === "manage" && (
                  <MilestoneManagement
                    projectId={projectId}
                    isClient
                    isFreelancer={false}
                    onMilestonesUpdated={setMilestones}
                  />
                )}
                {activeTab === "track" && (
                  <MilestoneTracker
                    projectId={projectId}
                    milestones={milestones}
                    isClient
                    isFreelancer={false}
                    onRefresh={refreshMilestones}
                  />
                )}
              </div>
            </>
          )}
        </div>
      </ClientDashboardLayout>
    </>
  );
}
