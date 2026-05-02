"use client";

import { useState } from "react";
import { Tooltip } from "react-tooltip";

const initialLogs = [
  {
    id: 1,
    level: "info",
    message: "User admin logged in successfully",
    date: "2025-01-10 10:30 AM",
  },
  {
    id: 2,
    level: "warning",
    message: "Payment gateway response delayed",
    date: "2025-01-10 11:15 AM",
  },
  {
    id: 3,
    level: "error",
    message: "Failed to update subscription plan",
    date: "2025-01-10 12:05 PM",
  },
  {
    id: 4,
    level: "info",
    message: "Support ticket #245 resolved",
    date: "2025-01-10 01:20 PM",
  },
];

export default function SystemLogs() {
  const [logs, setLogs] = useState(initialLogs);

  const handleDelete = (id) => {
    setLogs(logs.filter((log) => log.id !== id));
  };

  const handleClearLogs = () => {
    setLogs([]);
  };

  const levelColor = (level) => {
    switch (level) {
      case "error":
        return "text-danger";
      case "warning":
        return "text-warning";
      default:
        return "text-success";
    }
  };

  return (
    <div className="ps-widget bgc-white bdrs4 p30 mb30 position-relative">
      {/* Header */}
      <div className="bdrb1 pb15 mb30 d-sm-flex justify-content-between">
        <h5 className="list-title">System Logs</h5>
        <button
          className="add-more-btn text-danger border-0 bg-transparent"
          onClick={handleClearLogs}
        >
          <i className="icon far fa-trash-alt mr10" />
          Clear Logs
        </button>
      </div>

      {/* Logs */}
      <div className="educational-quality ps-0">
        {logs.length === 0 && (
          <p className="text-muted">No system logs available.</p>
        )}

        {logs.map((log) => (
          <div key={log.id} className="wrapper mb30 position-relative">
            <div className="del-edit">
              <span
                className="icon"
                id={`delete-log-${log.id}`}
                onClick={() => handleDelete(log.id)}
                style={{ cursor: "pointer" }}
              >
                <Tooltip anchorSelect={`#delete-log-${log.id}`}>
                  Delete
                </Tooltip>
                <span className="flaticon-delete" />
              </span>
            </div>

            <span className={`tag ${levelColor(log.level)}`}>
              {log.level.toUpperCase()}
            </span>

            <h6 className="mt15">{log.message}</h6>
            <p className="mb-0 text-muted">{log.date}</p>
          </div>
        ))}
      </div>

      {/* Footer */}
      <div className="text-start">
        <button className="ud-btn btn-thm">
          Save Changes
          <i className="fal fa-arrow-right-long" />
        </button>
      </div>
    </div>
  );
}
