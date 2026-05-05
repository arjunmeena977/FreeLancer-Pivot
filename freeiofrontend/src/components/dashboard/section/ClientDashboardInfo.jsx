import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import DoughnutChart from "../chart/DoughnutChart";
import LineChart from "../chart/LineChart";
import DashboardNavigation from "../header/DashboardNavigation";
import { API } from "@/Common/ServerAPI";

export default function ClientDashboardInfo() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    activeProjects: 0,
    newProjects: 0,
    totalSpent: 0,
    hiredFreelancers: 0,
    unreadMessages: 0,
  });
  const [recentProjects, setRecentProjects] = useState([]);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem("access_token");
        const headers = { Authorization: `Bearer ${token}` };

        const [
          projectsRes,
          projectOverviewRes,
          spendingOverviewRes,
          notificationsRes
        ] = await Promise.all([
          fetch(`${API.BaseUrl}/client/projects`, { headers }),
          fetch(`${API.BaseUrl}/client/analytics/project-overview`, { headers }),
          fetch(`${API.BaseUrl}/client/analytics/spending-overview`, { headers }),
          fetch(`${API.BaseUrl}/client/notifications/unread-count`, { headers }),
        ]);

        const projectsData = await projectsRes.json();
        const projectOverview = await projectOverviewRes.json();
        const spendingOverview = await spendingOverviewRes.json();
        const notificationsData = await notificationsRes.json();

        const projects = projectsData.success && Array.isArray(projectsData.data) ? projectsData.data : [];
        
        setStats({
          activeProjects: projectOverview.in_progress_projects || 0,
          newProjects: projectOverview.open_projects || 0,
          totalSpent: parseFloat(spendingOverview.total_spent || 0),
          hiredFreelancers: projectOverview.hired_projects || 0,
          unreadMessages: notificationsData.count || 0,
        });

        // Set top 5 recent projects, sorted by creation date (assuming descending from API)
        setRecentProjects(projects.slice(0, 5));
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  return (
    <>
      <div className="dashboard__content hover-bgc-color">
        <div className="row pb40">
          <div className="col-lg-12">
            <DashboardNavigation />
          </div>
          <div className="col-lg-12">
            <div className="dashboard_title_area">
              <h2>Client Dashboard</h2>
              <p className="text">Manage your projects and freelancers.</p>
            </div>
          </div>
        </div>

        {/* STATS CARDS */}
        <div className="row">
          <div className="col-sm-6 col-xxl-3">
            <div className="d-flex align-items-center justify-content-between statistics_funfact">
              <div className="details">
                <div className="fz15">Active Projects</div>
                <div className="title">{loading ? "..." : stats.activeProjects}</div>
                <div className="text fz14">
                  <span className="text-thm">{loading ? "..." : stats.newProjects}</span> New Projects
                </div>
              </div>
              <div className="icon text-center">
                <i className="flaticon-content" />
              </div>
            </div>
          </div>
          <div className="col-sm-6 col-xxl-3">
            <div className="d-flex align-items-center justify-content-between statistics_funfact">
              <div className="details">
                <div className="fz15">Total Spent</div>
                <div className="title">{loading ? "..." : `$${stats.totalSpent.toFixed(2)}`}</div>
                <div className="text fz14">
                  <span className="text-thm">USD</span> All Time
                </div>
              </div>
              <div className="icon text-center">
                <i className="flaticon-dollar" />
              </div>
            </div>
          </div>
          <div className="col-sm-6 col-xxl-3">
            <div className="d-flex align-items-center justify-content-between statistics_funfact">
              <div className="details">
                <div className="fz15">Hired Freelancers</div>
                <div className="title">{loading ? "..." : stats.hiredFreelancers}</div>
                <div className="text fz14">
                  <span className="text-thm">Total</span> Unique
                </div>
              </div>
              <div className="icon text-center">
                <i className="flaticon-user" />
              </div>
            </div>
          </div>
          <div className="col-sm-6 col-xxl-3">
            <div className="d-flex align-items-center justify-content-between statistics_funfact">
              <div className="details">
                <div className="fz15">Notifications</div>
                <div className="title">{loading ? "..." : stats.unreadMessages}</div>
                <div className="text fz14">
                  <span className="text-thm">New</span> Unread
                </div>
              </div>
              <div className="icon text-center">
                <i className="flaticon-chat" />
              </div>
            </div>
          </div>
        </div>

        <div className="row">
          <div className="col-xl-7">
            <div className="ps-widget bgc-white bdrs4 p30 mb30 overflow-hidden position-relative">
              <div className="bdrb1 pb15 mb25">
                <h5 className="list-title">Project Statistics</h5>
              </div>
              <div className="dashboard_chart_wrapper">
                <LineChart />
              </div>
            </div>
          </div>
          <div className="col-xl-5">
            <div className="ps-widget bgc-white bdrs4 p30 mb30 overflow-hidden position-relative">
              <div className="bdrb1 pb15 mb25">
                <h5 className="list-title">Budget Distribution</h5>
              </div>
              <div className="dashboard_chart_wrapper">
                <DoughnutChart />
              </div>
            </div>
          </div>
        </div>

        {/* RECENT PROJECTS TABLE */}
        <div className="row">
          <div className="col-xl-12">
            <div className="ps-widget bgc-white bdrs4 p30 mb30 overflow-hidden position-relative">
              <div className="bdrb1 pb15 mb30 d-sm-flex justify-content-between">
                <h5 className="list-title">Recent Projects</h5>
                <Link to="/clientpages/my-projects" className="text-decoration-underline text-thm">
                  View All
                </Link>
              </div>
              <div className="packages_table table-responsive">
                <table className="table-style3 table at-savesearch">
                  <thead className="t-head">
                    <tr>
                      <th scope="col">Project Name</th>
                      <th scope="col">Status</th>
                      <th scope="col">Budget Type</th>
                      <th scope="col">Budget</th>
                      <th scope="col">Action</th>
                    </tr>
                  </thead>
                  <tbody className="t-body">
                    {loading ? (
                      <tr>
                        <td colSpan="5" className="text-center py-5">
                          <div className="spinner-border text-primary" role="status">
                            <span className="visually-hidden">Loading...</span>
                          </div>
                        </td>
                      </tr>
                    ) : recentProjects.length === 0 ? (
                      <tr>
                        <td colSpan="5" className="text-center py-5">
                          <p className="text-muted mb-0">No projects yet. Start by posting a project!</p>
                          <Link to="/post-a-project" className="ud-btn btn-thm mt-3">
                            Post a Project <i className="fal fa-arrow-right-long"></i>
                          </Link>
                        </td>
                      </tr>
                    ) : (
                      recentProjects.map((project) => (
                        <tr key={project.project_id || project.id}>
                          <td className="vam">
                            <strong>{project.title}</strong>
                            <div className="text-muted small">
                              {new Date(project.created_at).toLocaleDateString()}
                            </div>
                          </td>
                          <td className="vam">
                            <span className={`badge bg-${
                              project.status === 'open' ? 'success' : 
                              project.status === 'in_progress' ? 'primary' : 
                              project.status === 'completed' ? 'secondary' : 'warning'
                            }`}>
                              {project.status?.replace('_', ' ').toUpperCase()}
                            </span>
                          </td>
                          <td className="vam text-capitalize">{project.budget_type || project.budgetType}</td>
                          <td className="vam">
                            {(project.budget_type || project.budgetType) === 'fixed'
                              ? `$${project.fixed_budget || project.fixedBudget}`
                              : `$${project.budget_min || project.minHourlyRate} - $${project.budget_max || project.maxHourlyRate}/hr`}
                          </td>
                          <td className="vam">
                            <Link to={`/project-single/${project.project_id || project.id}`} className="ud-btn btn-light-thm btn-sm">
                              View Details
                            </Link>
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
    </>
  );
}
