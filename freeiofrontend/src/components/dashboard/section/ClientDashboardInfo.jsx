import { product1 } from "@/data/product";
import DoughnutChart from "../chart/DoughnutChart";
import LineChart from "../chart/LineChart";
import DashboardNavigation from "../header/DashboardNavigation";
import { job1 } from "@/data/job";

export default function ClientDashboardInfo() {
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
        <div className="row">
          <div className="col-sm-6 col-xxl-3">
            <div className="d-flex align-items-center justify-content-between statistics_funfact">
              <div className="details">
                <div className="fz15">Active Projects</div>
                <div className="title">0</div>
                <div className="text fz14">
                  <span className="text-thm">0</span> New Projects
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
                <div className="title">$0</div>
                <div className="text fz14">
                  <span className="text-thm">$0</span> This Month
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
                <div className="title">0</div>
                <div className="text fz14">
                  <span className="text-thm">0</span> Active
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
                <div className="fz15">Messages</div>
                <div className="title">0</div>
                <div className="text fz14">
                  <span className="text-thm">0</span> Unread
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
        <div className="row">
          <div className="col-xl-12">
            <div className="ps-widget bgc-white bdrs4 p30 mb30 overflow-hidden position-relative">
              <div className="bdrb1 pb15 mb30 d-sm-flex justify-content-between">
                <h5 className="list-title">Recent Projects</h5>
                <a href="/client/projects" className="text-decoration-underline text-thm">
                  View All
                </a>
              </div>
              <div className="packages_table table-responsive">
                <table className="table-style3 table at-savesearch">
                  <thead className="t-head">
                    <tr>
                      <th scope="col">Project Name</th>
                      <th scope="col">Freelancer</th>
                      <th scope="col">Status</th>
                      <th scope="col">Budget</th>
                      <th scope="col">Action</th>
                    </tr>
                  </thead>
                  <tbody className="t-body">
                    <tr>
                      <td colSpan="5" className="text-center py-5">
                        <p className="text-muted mb-0">No projects yet. Start by posting a project!</p>
                        <button className="ud-btn btn-thm mt-3">
                          Post a Project <i className="fal fa-arrow-right-long"></i>
                        </button>
                      </td>
                    </tr>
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
