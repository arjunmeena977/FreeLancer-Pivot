import { jobType } from "@/data/listing";
import listingStore from "@/store/listingStore";
import { useState } from "react";

export default function ProjectTypeDropdown() {
  const [getProjectType, setProjectType] = useState([]);
  const setJobTypeState = listingStore((state) => state.setJobType);
  const getJobTypeState = listingStore((state) => state.getJobType);

  // project type handler
  const projectTypeHandler = (item) => {
    if (getProjectType.includes(item)) {
      setProjectType(getProjectType.filter((elm) => elm !== item));
      setJobTypeState(getProjectType.filter((elm) => elm !== item));
    } else {
      setProjectType((prev) => [...prev, item]);
      setJobTypeState((prev) => [...prev, item]);
    }
  };

  return (
    <>
      <div className="widget-wrapper pb25 mb0">
        <div className="checkbox-style1">
          {jobType.map((item, i) => (
            <label className="custom_checkbox" key={i}>
              {item}
              <input
                type="checkbox"
                onChange={() => projectTypeHandler(item)}
                checked={getJobTypeState?.includes(item)}
              />
              <span className="checkmark" />
            </label>
          ))}
        </div>
      </div>
    </>
  );
}
