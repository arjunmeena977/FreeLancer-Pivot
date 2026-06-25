import React, { useState, useEffect } from 'react';
import FreelancerDashboardLayout from '@/components/dashboard/FreelancerDashboardLayout';
import { getTasks, createTask, updateTask, deleteTask } from '@/services/freelancerToolsApi';
import { ClipboardList, Plus, CheckCircle, Circle, Trash2, Calendar, AlertCircle } from 'lucide-react';

export default function TasklistsPage() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");
  
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await getTasks();
      if (res.success) {
        setTasks(res.data || []);
      }
    } catch (err) {
      console.error("Failed to load tasks:", err);
      setError("Failed to load task list. Please refresh the page.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    try {
      setSubmitting(true);
      const res = await createTask({ title, description, due_date: dueDate || null });
      if (res.success) {
        setTasks(prev => [res.data, ...prev]);
        setTitle("");
        setDescription("");
        setDueDate("");
      }
    } catch (err) {
      console.error("Failed to create task:", err);
      setError("Failed to add task. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggle = async (task) => {
    try {
      const updatedStatus = !task.is_completed;
      const res = await updateTask(task.task_id, { is_completed: updatedStatus });
      if (res.success) {
        setTasks(prev => prev.map(t => t.task_id === task.task_id ? { ...t, is_completed: updatedStatus } : t));
      }
    } catch (err) {
      console.error("Failed to toggle task:", err);
    }
  };

  const handleDelete = async (id) => {
    try {
      const res = await deleteTask(id);
      if (res.success) {
        setTasks(prev => prev.filter(t => t.task_id !== id));
      }
    } catch (err) {
      console.error("Failed to delete task:", err);
    }
  };

  const pendingTasks = tasks.filter(t => !t.is_completed);
  const completedTasks = tasks.filter(t => t.is_completed);

  return (
    <FreelancerDashboardLayout>
      <div className="container py-5" style={{ minHeight: "80vh" }}>
        
        {/* Page Header */}
        <div className="d-flex justify-content-between align-items-center mb-5 flex-wrap gap-3">
          <div>
            <h2 className="fw-bold mb-1 text-dark" style={{ letterSpacing: "-0.5px" }}>Task Organizer</h2>
            <p className="text-muted mb-0">Plan, track, and complete your tasks for ongoing freelance projects</p>
          </div>
          <div className="d-flex gap-2">
            <span className="badge bg-warning bg-opacity-10 text-warning px-3 py-2 rounded-pill fw-semibold">
              {pendingTasks.length} Pending
            </span>
            <span className="badge bg-success bg-opacity-10 text-success px-3 py-2 rounded-pill fw-semibold">
              {completedTasks.length} Completed
            </span>
          </div>
        </div>

        {error && (
          <div className="alert alert-danger border-0 rounded-3 p-3 mb-4 shadow-sm" role="alert">
            {error}
          </div>
        )}

        <div className="row g-4">
          {/* Create Task Form */}
          <div className="col-12 col-lg-4">
            <div className="card border-0 shadow-sm rounded-4 p-4 bg-white position-sticky" style={{ top: "100px", border: "1px solid rgba(0,0,0,0.02)" }}>
              <h5 className="fw-bold text-dark mb-4 d-flex align-items-center gap-2">
                <Plus size={18} className="text-primary" />
                <span>Add New Task</span>
              </h5>
              
              <form onSubmit={handleCreate}>
                <div className="mb-3">
                  <label className="form-label fw-semibold text-muted mb-2" style={{ fontSize: "13px" }}>Task Title</label>
                  <input
                    type="text"
                    className="form-control rounded-3 border-light-subtle shadow-none"
                    placeholder="What needs to be done?"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                    style={{ fontSize: "14px", padding: "10px 14px" }}
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label fw-semibold text-muted mb-2" style={{ fontSize: "13px" }}>Description</label>
                  <textarea
                    className="form-control rounded-3 border-light-subtle shadow-none"
                    rows={3}
                    placeholder="Add task details (optional)..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    style={{ fontSize: "14px", padding: "10px 14px", resize: "none" }}
                  />
                </div>

                <div className="mb-4">
                  <label className="form-label fw-semibold text-muted mb-2" style={{ fontSize: "13px" }}>Due Date</label>
                  <input
                    type="date"
                    className="form-control rounded-3 border-light-subtle shadow-none"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    style={{ fontSize: "14px", padding: "10px 14px" }}
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting || !title.trim()}
                  className="btn btn-primary w-100 py-2.5 rounded-3 fw-bold shadow-sm d-flex align-items-center justify-content-center gap-2"
                >
                  {submitting ? (
                    <span className="spinner-border spinner-border-sm" role="status"></span>
                  ) : (
                    <>
                      <Plus size={18} />
                      <span>Add Task</span>
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>

          {/* Task Lists Columns */}
          <div className="col-12 col-lg-8">
            {loading ? (
              <div className="d-flex justify-content-center align-items-center py-5">
                <div className="spinner-border text-primary" role="status">
                  <span className="visually-hidden">Loading...</span>
                </div>
              </div>
            ) : tasks.length === 0 ? (
              /* Empty state */
              <div className="text-center py-5 px-4 bg-white rounded-4 shadow-sm border border-light">
                <div className="d-inline-flex p-4 bg-primary bg-opacity-10 text-primary rounded-circle mb-4">
                  <ClipboardList size={40} />
                </div>
                <h4 className="fw-bold text-dark mb-2">Your Taskboard is Clear</h4>
                <p className="text-muted mx-auto mb-0" style={{ maxWidth: "360px" }}>
                  Create checklists, set reminders, and manage your progress by adding a task in the form to the left.
                </p>
              </div>
            ) : (
              /* Task list lists */
              <div className="d-flex flex-column gap-4">
                
                {/* Pending Tasks Section */}
                {pendingTasks.length > 0 && (
                  <div>
                    <h6 className="fw-bold text-dark mb-3 uppercase tracking-wider" style={{ fontSize: "12px", opacity: 0.8 }}>
                      PENDING ({pendingTasks.length})
                    </h6>
                    <div className="d-flex flex-column gap-2.5">
                      {pendingTasks.map((task) => (
                        <div key={task.task_id} className="card border-0 shadow-sm rounded-3 bg-white task-item">
                          <div className="card-body p-3.5 d-flex align-items-start justify-content-between gap-3">
                            <div className="d-flex align-items-start gap-3">
                              <button 
                                onClick={() => handleToggle(task)}
                                className="btn p-0 border-0 bg-transparent text-muted transition-all hover-scale"
                              >
                                <Circle size={20} />
                              </button>
                              <div>
                                <h6 className="fw-bold text-dark mb-1" style={{ fontSize: "15px" }}>{task.title}</h6>
                                {task.description && (
                                  <p className="text-muted mb-2" style={{ fontSize: "13px" }}>{task.description}</p>
                                )}
                                {task.due_date && (
                                  <div className="d-flex align-items-center gap-1.5 text-danger" style={{ fontSize: "12px" }}>
                                    <Calendar size={13} />
                                    <span>Due on {new Date(task.due_date).toLocaleDateString()}</span>
                                  </div>
                                )}
                              </div>
                            </div>
                            <button 
                              onClick={() => handleDelete(task.task_id)}
                              className="btn btn-light btn-sm text-muted p-2 rounded-3 border-0 delete-btn"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Completed Tasks Section */}
                {completedTasks.length > 0 && (
                  <div>
                    <h6 className="fw-bold text-muted mb-3 uppercase tracking-wider" style={{ fontSize: "12px" }}>
                      COMPLETED ({completedTasks.length})
                    </h6>
                    <div className="d-flex flex-column gap-2.5">
                      {completedTasks.map((task) => (
                        <div key={task.task_id} className="card border-0 shadow-sm rounded-3 bg-light task-item completed">
                          <div className="card-body p-3.5 d-flex align-items-start justify-content-between gap-3">
                            <div className="d-flex align-items-start gap-3">
                              <button 
                                onClick={() => handleToggle(task)}
                                className="btn p-0 border-0 bg-transparent text-success transition-all hover-scale"
                              >
                                <CheckCircle size={20} />
                              </button>
                              <div>
                                <h6 className="fw-bold text-muted text-decoration-line-through mb-1" style={{ fontSize: "15px" }}>{task.title}</h6>
                                {task.description && (
                                  <p className="text-muted text-decoration-line-through mb-0" style={{ fontSize: "13px" }}>{task.description}</p>
                                )}
                              </div>
                            </div>
                            <button 
                              onClick={() => handleDelete(task.task_id)}
                              className="btn btn-light btn-sm text-muted p-2 rounded-3 border-0 delete-btn"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

              </div>
            )}
          </div>
        </div>

      </div>

      <style>{`
        .task-item {
          border-left: 4px solid #ff3c6a !important; /* accent border */
          transition: transform 0.15s, box-shadow 0.15s;
        }
        .task-item:hover {
          transform: translateX(3px);
          box-shadow: 0 4px 12px rgba(0,0,0,0.05) !important;
        }
        .task-item.completed {
          border-left: 4px solid #198754 !important;
          opacity: 0.7;
        }
        .hover-scale:hover {
          transform: scale(1.1);
        }
        .delete-btn:hover {
          background-color: rgba(220, 53, 69, 0.1) !important;
          color: #dc3545 !important;
        }
        .text-decoration-line-through {
          text-decoration: line-through;
        }
      `}</style>
    </FreelancerDashboardLayout>
  );
}
