import React, { useState, useMemo } from "react";
import "./category-manager.css";

/*
  Make sure Bootstrap CSS is included in your app (example CDN in index.html):
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css" rel="stylesheet" />
*/

const initialCategories = [
  {
    id: 1,
    name: "Design & Creative",
    description: "UI/UX, Illustration, Branding",
    skills: ["Figma", "Illustrator", "Photoshop"],
  },
  {
    id: 2,
    name: "Development & IT",
    description: "Frontend, Backend, DevOps",
    skills: ["React", "Node.js", "Docker"],
  },
  {
    id: 3,
    name: "Marketing",
    description: "SEO, Content, Growth",
    skills: ["SEO", "Content Writing", "Analytics"],
  },
];

export default function CategoryManager() {
  const [categories, setCategories] = useState(initialCategories);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 6;

  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [formName, setFormName] = useState("");
  const [formDescription, setFormDescription] = useState("");
  const [formSkillInput, setFormSkillInput] = useState("");
  const [formSkills, setFormSkills] = useState([]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return categories.filter(
      (c) =>
        q === "" ||
        c.name.toLowerCase().includes(q) ||
        (c.description || "").toLowerCase().includes(q) ||
        c.skills.some((s) => s.toLowerCase().includes(q))
    );
  }, [categories, query]);

  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const pageItems = filtered.slice((page - 1) * pageSize, page * pageSize);

  function openCreate() {
    setEditing(null);
    setFormName("");
    setFormDescription("");
    setFormSkills([]);
    setFormSkillInput("");
    setShowForm(true);
  }

  function openEdit(cat) {
    setEditing(cat);
    setFormName(cat.name);
    setFormDescription(cat.description || "");
    setFormSkills([...cat.skills]);
    setFormSkillInput("");
    setShowForm(true);
  }

  function saveForm() {
    const name = formName.trim();
    if (!name) return alert("Category name is required");

    if (editing) {
      setCategories((prev) =>
        prev.map((c) =>
          c.id === editing.id ? { ...c, name, description: formDescription, skills: formSkills } : c
        )
      );
    } else {
      const id = Math.max(0, ...categories.map((c) => c.id)) + 1;
      setCategories((prev) => [...prev, { id, name, description: formDescription, skills: formSkills }]);
    }
    setShowForm(false);
  }

  function removeCategory(id) {
    if (!confirm("Delete this category? This action cannot be undone.")) return;
    setCategories((prev) => prev.filter((c) => c.id !== id));
  }

  function addSkill() {
    const s = formSkillInput.trim();
    if (!s) return;
    if (formSkills.includes(s)) {
      setFormSkillInput("");
      return;
    }
    setFormSkills((prev) => [...prev, s]);
    setFormSkillInput("");
  }

  function removeSkill(idx) {
    setFormSkills((prev) => prev.filter((_, i) => i !== idx));
  }

  return (
    <div className="py-4 bg-light min-vh-100">
      <div className="container">
        <div className="d-flex flex-column flex-md-row align-items-start align-items-md-center justify-content-between mb-4 gap-3">
          <div>
            <h2 className="h4 mb-1">Category Manager</h2>
            <p className="text-muted mb-0">Create, edit and manage categories and their skills.</p>
          </div>

          <div className="d-flex gap-2 w-100 w-md-auto">
          <input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Search categories or skills"
            className="form-control me-2"
            style={{ minWidth: 220 }}
          />
          <button onClick={openCreate} className="btn btn-primary text-white">
            Create Category
          </button>
        </div>

        </div>

        <div className="card shadow-sm mb-4">
          <div className="card-body p-3">
            {pageItems.length === 0 ? (
              <div className="text-center text-muted py-4">No categories found.</div>
            ) : (
              <div className="row g-3">
                {pageItems.map((c) => (
                  <div key={c.id} className="col-12">
                    <div className="card border-0 bg-white shadow-sm">
                      <div className="card-body d-flex flex-column flex-md-row align-items-start align-items-md-center justify-content-between gap-3">
                        <div className="flex-grow-1">
                          <div className="d-flex align-items-center flex-wrap gap-2">
                            <h5 className="mb-0 me-2 text-truncate" style={{ maxWidth: "60%" }}>{c.name}</h5>
                            <small className="text-muted">({c.skills.length} skills)</small>
                          </div>
                          <p className="mb-2 text-muted small">{c.description}</p>

                          <div className="d-flex flex-wrap gap-2">
                            {c.skills.map((s, i) => (
                              <span key={i} className="badge bg-light text-dark border">
                                {s}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="d-flex flex-column align-items-end">
                          <small className="text-muted mb-2">ID: {c.id}</small>
                          <div className="d-flex gap-2">
                            <button className="btn btn-sm btn-outline-secondary" onClick={() => openEdit(c)}>
                              Edit
                            </button>
                            <button className="btn btn-sm btn-outline-danger" onClick={() => removeCategory(c.id)}>
                              Delete
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="card-footer bg-white border-top d-flex flex-column flex-md-row align-items-center justify-content-between gap-3">
            <div className="text-muted small">
              {filtered.length === 0
                ? "Showing 0 of 0"
                : `Showing ${(page - 1) * pageSize + 1} - ${Math.min(page * pageSize, filtered.length)} of ${filtered.length}`}
            </div>

            <div className="d-flex align-items-center gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="btn btn-sm btn-outline-secondary"
              >
                Prev
              </button>
              <div className="small">Page {page} / {pages}</div>
              <button
                onClick={() => setPage((p) => Math.min(pages, p + 1))}
                disabled={page === pages}
                className="btn btn-sm btn-outline-secondary"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Modal-like overlay (React controlled) */}
      {showForm && (
        <div className="category-modal-backdrop" onClick={() => setShowForm(false)}>
          <div
            className="category-modal-card"
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="category-modal-header">
              <div>
                <span className="category-modal-badge">Category</span>
                <h5 className="category-modal-title">{editing ? "Edit Category" : "Create Category"}</h5>
                <p className="category-modal-subtitle">Add a title, description, and relevant skills.</p>
              </div>
              <button type="button" className="category-modal-close" onClick={() => setShowForm(false)}>
                x
              </button>
            </div>

            <div className="category-modal-body">
              <div className="mb-3">
                <label className="form-label">Name</label>
                <input
                  className="form-control"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                />
              </div>

              <div className="mb-3">
                <label className="form-label">Description</label>
                <input
                  className="form-control"
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                />
              </div>

              <div className="mb-3">
                <label className="form-label">Skills</label>
                <div className="d-flex gap-2">
                  <input
                    className="form-control"
                    value={formSkillInput}
                    onChange={(e) => setFormSkillInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && addSkill()}
                  />
                  <button className="btn btn-outline-secondary" onClick={addSkill}>Add</button>
                </div>

                <div className="mt-2 d-flex flex-wrap gap-2">
                  {formSkills.length === 0 && (
                    <span className="text-muted small">No skills added yet.</span>
                  )}

                  {formSkills.map((s, i) => (
                    <span key={i} className="badge bg-light text-dark border">
                      {s}
                      <button
                        className="btn btn-sm btn-link text-danger p-0 ms-1"
                        onClick={() => removeSkill(i)}
                      >
                        x
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="category-modal-footer">
              <button className="btn btn-primary" onClick={() => setShowForm(false)}>
                Cancel
              </button>
              <button className="btn btn-primary" onClick={saveForm}>
                Save
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
