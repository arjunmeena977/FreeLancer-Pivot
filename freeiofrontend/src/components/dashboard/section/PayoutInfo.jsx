import { useState } from "react";
import DashboardNavigation from "../header/DashboardNavigation";
import Pagination1 from "@/components/section/Pagination1";
import PaymentMethod from "./PaymentMethod";
import PayoutCard1 from "../card/PayoutCard1";
import CreatePayoutModal from "@/components/modal/CreatePayoutModal";
import EditPayoutStatusModal from "@/components/modal/EditPayoutStatusModal";
import { payout as payoutData } from "@/data/dashboard";

export default function PayoutInfo() {
  const [openCreate, setOpenCreate] = useState(false);
  const [openEdit, setOpenEdit] = useState(false);
  const [selectedPayout, setSelectedPayout] = useState(null);
  const [payouts, setPayouts] = useState(payoutData);
  const [editIndex, setEditIndex] = useState(null);


  const handleEditClick = (item) => {
    setSelectedPayout(item);
    setOpenEdit(true);
  };

const handleSaveStatus = (newStatus) => {
  setPayouts((prev) =>
    prev.map((item, index) =>
      index === editIndex
        ? { ...item, status: newStatus }
        : item
    )
  );
};
const getStatusClass = (status) => {
  switch (status) {
    case 1:
      return "style1"; // Pending
    case 2:
      return "style2"; // Processing
    case 3:
      return "style3"; // Paid
    case 4:
      return "style4"; // Rejected
    default:
      return "style1";
  }
};
const getStatusText = (status) => {
  switch (status) {
    case 1:
      return "Pending";
    case 2:
      return "Processing";
    case 3:
      return "Paid";
    case 4:
      return "Rejected";
    default:
      return "Unknown";
  }
};


  return (
    <>
      <div className="dashboard__content hover-bgc-color">
        <div className="row pb40">
          <div className="col-lg-12">
            <DashboardNavigation />
          </div>
        </div>

        <div className="row align-items-center justify-content-between pb40">
          <div className="col-lg-6">
            <div className="dashboard_title_area">
              <h2>Payouts</h2>
              <p className="text">
                View your earnings, payout history, and track payment status.
              </p>
            </div>
          </div>

          <div className="col-lg-6 text-lg-end">
            <button
              className="ud-btn btn-dark"
              onClick={() => setOpenCreate(true)}
            >
              Create Payout
            </button>
          </div>
        </div>

        <div className="ps-widget bgc-white bdrs4 p30 mb60">
          <div className="table-responsive">
            <table className="table-style3 table">
              <thead>
                <tr>
                  <th>Amount</th>
                  <th>Date</th>
                  <th>Payout Method</th>
                  <th>Payment Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {payouts.map((item, i) => (
                  <tr key={i}>
                    <td>${item.amount}</td>
                    <td>{item.date}</td>
                    <td>{item.method}</td>
                    <td>
                    <span className={`pending-style ${getStatusClass(item.status)}`}>
                      {getStatusText(item.status)}
                    </span>
                  </td>


                    <td>
                      <button
                        className="ud-btn btn-light btn-sm"
                        onClick={() => {
                          setEditIndex(i);
                          setOpenEdit(true);
                        }}
                      >
                        Edit
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <Pagination1 />
          </div>
        </div>

        <div className="ps-widget bgc-white bdrs4 p30">
          <PaymentMethod />
        </div>
      </div>

      {/* Modals */}
      <CreatePayoutModal
        open={openCreate}
        onClose={() => setOpenCreate(false)}
      />

      <EditPayoutStatusModal
        open={openEdit}
        payout={payouts[editIndex]}
        onClose={() => setOpenEdit(false)}
        onSave={handleSaveStatus}
      />
    </>
  );
}
