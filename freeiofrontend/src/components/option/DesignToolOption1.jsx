import { designTools } from "@/data/listing";
import listingStore from "@/store/listingStore";
import { useState } from "react";

export default function DesignToolOption1() {
  const getDesginTool = listingStore((state) => state.getDesginTool);
  const setDesginTool = listingStore((state) => state.setDesginTool);
  const [searchTerm, setSearchTerm] = useState("");

  // handler
  const designToolsHandler = (data) => {
    setDesginTool(data);
  };

  const filteredTools = designTools.filter(item => 
    item.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <>
      <div className="card-body card-body px-0 pt-0">
        <div className="search_area mb-3">
          <input
            type="text"
            className="form-control"
            placeholder="Search skills"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="checkbox-style1 mb15" style={{ maxHeight: "250px", overflowY: "auto", paddingRight: "10px" }}>
          {filteredTools.map((item, i) => (
            <label key={i} className="custom_checkbox">
              {item.title}
              <input
                type="checkbox"
                checked={getDesginTool.includes(item.value)}
                onChange={() => designToolsHandler(item.value)}
              />
              <span className="checkmark" />
              <span className="right-tags">({item.total})</span>
            </label>
          ))}
          {filteredTools.length === 0 && <span className="text-muted">No skills found</span>}
        </div>
      </div>
    </>
  );
}
