import { useState } from "react";

export default function AddServiceModal({ show, onClose, onSave }) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [price, setPrice] = useState("");

  if (!show) return null;

  const handleSave = () => {
    if (!title || !category || !price) {
      alert("Please fill all fields");
      return;
    }

    onSave({
      id: Date.now(),
      title,
      category,
      price: `$${price}.00/Fixed`,
    });

    setTitle("");
    setCategory("");
    setPrice("");
    onClose();
  };

  return (
    <>
      {/* Overlay */}
      <div
        onClick={onClose}
        style={{
          position: "fixed",
          inset: 0,
          backgroundColor: "rgba(0,0,0,0.65)",
          zIndex: 9998,
        }}
      />

      {/* Modal */}
      <div
        style={{
          position: "fixed",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          zIndex: 9999,
          width: "100%",
          maxWidth: "620px",
        }}
      >
        <div
          className="bg-white"
          style={{
            borderRadius: "12px",
            boxShadow: "0 20px 40px rgba(0,0,0,0.25)",
          }}
        >
          {/* Header */}
          <div className="d-flex justify-content-between align-items-center p-4 border-bottom">
            <h4 className="mb-0">Add Service</h4>
            <button className="btn-close" onClick={onClose} />
          </div>

          {/* Body */}
          <div className="p-4">
            <div className="mb-3">
              <label className="form-label">Service Title</label>
              <input
                className="form-control"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter service title"
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Category</label>
              <input
                className="form-control"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="Enter category"
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Price</label>
              <input
                type="number"
                className="form-control"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="Enter price"
              />
            </div>
          </div>

          {/* Footer */}
          <div className="p-4 border-top d-flex justify-content-end gap-2">
            <button className="btn btn-light" onClick={onClose}>
              Cancel
            </button>
            <button className="btn btn-success" onClick={handleSave}>
              Save Service
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
