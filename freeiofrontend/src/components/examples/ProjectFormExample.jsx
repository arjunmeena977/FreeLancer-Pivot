// Example: Complete Project Form with Skill Selector and Submit Notification
// This shows how to integrate both components together

import { useState } from 'react';
import SkillSelector from '@/components/skills/SkillSelector';
import ProjectSubmitNotification from '@/components/notifications/ProjectSubmitNotification';
import { validateSkillSelection, formatSkillsForDisplay } from '@/services/skillService';

export default function ProjectFormExample() {
  // Form state
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    budget: '',
    timeline: '1 month',
    milestones: [],
  });

  // Skills state
  const [selectedSkills, setSelectedSkills] = useState([]);
  const [skillError, setSkillError] = useState(null);

  // Notification state
  const [showNotification, setShowNotification] = useState(false);
  const [notificationData, setNotificationData] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Handle form field changes
  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Handle skills change
  const handleSkillsChange = (skills) => {
    setSelectedSkills(skills);
    setSkillError(null); // Clear error when user selects skills
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate skills
    const skillValidation = validateSkillSelection(selectedSkills, 1);
    if (!skillValidation.isValid) {
      setSkillError(skillValidation.message);
      return;
    }

    // Validate other fields
    if (!formData.title.trim()) {
      alert('Please enter project title');
      return;
    }

    if (!formData.budget || formData.budget <= 0) {
      alert('Please enter valid budget');
      return;
    }

    setIsSubmitting(true);

    try {
      // Prepare data for submission
      const submitData = {
        title: formData.title,
        description: formData.description,
        budget: formData.budget,
        timeline: formData.timeline,
        skillIds: selectedSkills,
        milestones: formData.milestones || [],
        totalAmount: formData.budget,
      };

      // Submit to backend
      const response = await fetch('/api/projects/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify(submitData),
      });

      if (!response.ok) {
        throw new Error('Failed to submit project');
      }

      const result = await response.json();

      // Prepare notification data
      const notification = {
        title: formData.title,
        budget: formData.budget,
        timeline: formData.timeline,
        skills: formatSkillsForDisplay(selectedSkills),
        description: formData.description,
        milestones: formData.milestones || [],
        totalAmount: formData.budget,
      };

      setNotificationData(notification);
      setShowNotification(true);

      // Reset form after notification
      resetForm();
    } catch (error) {
      console.error('Error submitting project:', error);
      alert('Error submitting project. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Reset form
  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      budget: '',
      timeline: '1 month',
      milestones: [],
    });
    setSelectedSkills([]);
    setSkillError(null);
  };

  // Handle create another project
  const handleCreateAnother = () => {
    resetForm();
    setShowNotification(false);
    setNotificationData(null);
    // Optionally scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="project-form-container">
      <h1>📝 Create New Project</h1>

      <form onSubmit={handleSubmit} className="project-form">
        {/* Project Title */}
        <div className="form-group">
          <label htmlFor="title">Project Title *</label>
          <input
            type="text"
            id="title"
            name="title"
            value={formData.title}
            onChange={handleFormChange}
            placeholder="e.g., Build React E-commerce Platform"
            required
            maxLength={100}
          />
          <small>{formData.title.length}/100 characters</small>
        </div>

        {/* Project Description */}
        <div className="form-group">
          <label htmlFor="description">Project Description</label>
          <textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleFormChange}
            placeholder="Describe your project in detail..."
            rows={5}
            maxLength={500}
          />
          <small>{formData.description.length}/500 characters</small>
        </div>

        {/* Budget */}
        <div className="form-group">
          <label htmlFor="budget">Budget (USD) *</label>
          <input
            type="number"
            id="budget"
            name="budget"
            value={formData.budget}
            onChange={handleFormChange}
            placeholder="e.g., 5000"
            min="100"
            max="1000000"
            required
          />
        </div>

        {/* Timeline */}
        <div className="form-group">
          <label htmlFor="timeline">Timeline</label>
          <select
            id="timeline"
            name="timeline"
            value={formData.timeline}
            onChange={handleFormChange}
          >
            <option value="Less than 1 month">Less than 1 month</option>
            <option value="1 month">1 month</option>
            <option value="2 months">2 months</option>
            <option value="3 months">3 months</option>
            <option value="3-6 months">3-6 months</option>
            <option value="6+ months">6+ months</option>
            <option value="Ongoing">Ongoing</option>
          </select>
        </div>

        {/* Skill Selector - MAIN COMPONENT */}
        <SkillSelector
          selectedSkills={selectedSkills}
          onChange={handleSkillsChange}
          error={skillError}
        />

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="submit-button"
        >
          {isSubmitting ? '⏳ Submitting...' : '🚀 Submit Project'}
        </button>
      </form>

      {/* Notification - MAIN COMPONENT */}
      <ProjectSubmitNotification
        isOpen={showNotification}
        onClose={() => setShowNotification(false)}
        projectData={notificationData}
        onConfirm={handleCreateAnother}
      />

      {/* Form Styles */}
      <style>{`
        .project-form-container {
          max-width: 800px;
          margin: 40px auto;
          padding: 20px;
        }

        .project-form-container h1 {
          text-align: center;
          color: #2c3e50;
          margin-bottom: 30px;
          font-size: 2rem;
        }

        .project-form {
          background: white;
          padding: 30px;
          border-radius: 12px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
        }

        .form-group {
          margin-bottom: 20px;
          display: flex;
          flex-direction: column;
        }

        .form-group label {
          font-weight: 600;
          color: #2c3e50;
          margin-bottom: 8px;
          font-size: 1rem;
        }

        .form-group input,
        .form-group textarea,
        .form-group select {
          padding: 12px;
          border: 2px solid #ecf0f1;
          border-radius: 6px;
          font-size: 1rem;
          font-family: inherit;
          transition: border-color 0.3s ease;
        }

        .form-group input:focus,
        .form-group textarea:focus,
        .form-group select:focus {
          outline: none;
          border-color: #667eea;
          box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
        }

        .form-group small {
          font-size: 0.85rem;
          color: #95a5a6;
          margin-top: 4px;
        }

        .submit-button {
          width: 100%;
          padding: 16px;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          border: none;
          border-radius: 8px;
          font-size: 1rem;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.3s ease;
          margin-top: 30px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
        }

        .submit-button:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(102, 126, 234, 0.6);
        }

        .submit-button:active:not(:disabled) {
          transform: translateY(0);
        }

        .submit-button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        @media (max-width: 768px) {
          .project-form-container {
            padding: 10px;
            margin: 20px auto;
          }

          .project-form {
            padding: 20px;
          }

          .project-form-container h1 {
            font-size: 1.5rem;
            margin-bottom: 20px;
          }
        }
      `}</style>
    </div>
  );
}
