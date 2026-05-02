import DashboardNavigation from "../header/DashboardNavigation";
import { useState } from "react";
import Pagination1 from "@/components/section/Pagination1";
import ManageServiceCard1 from "../card/ManageServiceCard1";
import { manageService as initialServices } from "@/data/dashboard";
import ProposalModal1 from "../modal/ProposalModal1";
import DeleteModal from "../modal/DeleteModal";
import AddServiceModal from "../../modal/AddServiceModal";

const tab = [
  "Active Services",
  "Pending Services",
  "Ongoing Services",
  "Completed Services",
  "Canceled Services",
];

export default function ManageServiceInfo() {
  const [selectedTab, setSelectedTab] = useState(0);
  const [showAddService, setShowAddService] = useState(false);
  const [services, setServices] = useState(initialServices);

  return (
    <>
      <div className="dashboard__content hover-bgc-color">
        <div className="row pb40">
          <div className="col-lg-12">
            <DashboardNavigation />
          </div>

          <div className="col-lg-9">
            <div className="dashboard_title_area">
              <h2>Manage Services</h2>
              <p className="text">
                We design a repeatable end-to-end workflow for every client.
              </p>
            </div>
          </div>

          <div className="col-lg-3 text-lg-end">
            <button
              className="ud-btn btn-dark default-box-shadow2"
              onClick={() => setShowAddService(true)}
            >
              Add Service
              <i className="fal fa-arrow-right-long" />
            </button>
          </div>
        </div>

        <div className="row">
          <div className="col-xl-12">
            <div className="ps-widget bgc-white bdrs4 p30 mb30">
              <div className="navtab-style1">
                <div className="nav nav-tabs mb30">
                  {tab.map((item, i) => (
                    <button
                      key={i}
                      className={`nav-link ps-0 ${
                        selectedTab === i ? "active" : ""
                      }`}
                      onClick={() => setSelectedTab(i)}
                    >
                      {item}
                    </button>
                  ))}
                </div>

                <div className="packages_table table-responsive">
                  <table className="table-style3 table">
                    <thead>
                      <tr>
                        <th>Title</th>
                        <th>Category</th>
                        <th>Type/Cost</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {services.map((item, i) => (
                        <ManageServiceCard1 key={i} data={item} />
                      ))}
                    </tbody>
                  </table>
                  <Pagination1 />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <ProposalModal1 />
      <DeleteModal />

      <AddServiceModal
        show={showAddService}
        onClose={() => setShowAddService(false)}
        onSave={(newService) =>
          setServices((prev) => [newService, ...prev])
        }
      />
    </>
  );
}
