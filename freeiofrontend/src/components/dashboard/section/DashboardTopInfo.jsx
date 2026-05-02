import React from "react";

const statisticsData = [
  {
    title: "Total Users",
    value: 10450,       // example value
    newItems: 320,      // example new count
    icon: "flaticon-users", 
    meta: "New Users",
  },
  {
    title: "Total Projects",
    value: 875,         // example value
    newItems: 42,
    icon: "flaticon-folder",
    meta: "New Projects",
  },
  {
    title: "Total Revenue",
    value: 482000,      // example value
    newItems: 15000,
    icon: "flaticon-profit",
    meta: "New Revenue",
  },
  {
    title: "Total Disputes",
    value: 37,          // example value
    newItems: 5,
    icon: "flaticon-warning",
    meta: "New Disputes",
  },
];


const DashboardTopInfo = () => {
  return (
    <div className="row">
      {statisticsData.map((statistic, index) => (
        <div className="col-sm-6 col-xxl-3" key={index}>
          <div className="d-flex align-items-center justify-content-between statistics_funfact">
            <div className="details">
              <div className="fz15">{statistic.title}</div>
              <div className="title">{statistic.value}</div>
              <div className="text fz14">
                <span className="text-thm">{statistic.newItems}+ </span>
                {statistic.meta}
              </div>
            </div>
            <div className="icon text-center">
              <i className={statistic.icon} />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default DashboardTopInfo;
