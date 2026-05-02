import { useState, useMemo } from "react";
import "./skillSelector.css";

export default function SkillSelector({ selectedSkills = [], onChange, error = null }) {
  const [searchTerm, setSearchTerm] = useState("");
  const [expandedCategory, setExpandedCategory] = useState(null);

  const skillCategories = {
    "Web Development": [
      { id: 1, name: "React", icon: "⚛️" },
      { id: 2, name: "Node.js", icon: "🟢" },
      { id: 3, name: "JavaScript", icon: "📜" },
      { id: 4, name: "Vue.js", icon: "💚" },
      { id: 5, name: "Angular", icon: "🅰️" },
    ],
    "Mobile Development": [
      { id: 6, name: "React Native", icon: "📱" },
      { id: 7, name: "Flutter", icon: "🦜" },
      { id: 8, name: "iOS Development", icon: "🍎" },
      { id: 9, name: "Android Development", icon: "🤖" },
      { id: 10, name: "Swift", icon: "⚡" },
    ],
    "Design": [
      { id: 11, name: "UI Design", icon: "🎨" },
      { id: 12, name: "UX Design", icon: "✨" },
      { id: 13, name: "Graphic Design", icon: "🖼️" },
      { id: 14, name: "Figma", icon: "🎯" },
      { id: 15, name: "Adobe XD", icon: "🖌️" },
    ],
    "Backend Development": [
      { id: 16, name: "Python", icon: "🐍" },
      { id: 17, name: "Java", icon: "☕" },
      { id: 18, name: "PHP", icon: "🔵" },
      { id: 19, name: "Laravel", icon: "🎪" },
      { id: 20, name: "Django", icon: "🎸" },
    ],
    "Database & DevOps": [
      { id: 21, name: "MongoDB", icon: "🍃" },
      { id: 22, name: "PostgreSQL", icon: "🐘" },
      { id: 23, name: "Docker", icon: "🐳" },
      { id: 24, name: "AWS", icon: "☁️" },
      { id: 25, name: "Firebase", icon: "🔥" },
    ],
    "Content & Marketing": [
      { id: 26, name: "Content Writing", icon: "✍️" },
      { id: 27, name: "SEO", icon: "📈" },
      { id: 28, name: "Social Media", icon: "📱" },
      { id: 29, name: "Email Marketing", icon: "📧" },
      { id: 30, name: "Copywriting", icon: "📝" },
    ],
    "Other": [
      { id: 31, name: "WordPress", icon: "📄" },
      { id: 32, name: "Data Analysis", icon: "📊" },
      { id: 33, name: "Machine Learning", icon: "🤖" },
      { id: 34, name: "Video Editing", icon: "🎬" },
      { id: 35, name: "3D Modeling", icon: "🎭" },
    ],
  };

  const allSkills = useMemo(() => {
    return Object.values(skillCategories).flat();
  }, []);

  const filteredSkills = useMemo(() => {
    const filtered = {};
    Object.entries(skillCategories).forEach(([category, skills]) => {
      const categorySkills = skills.filter((skill) =>
        skill.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
      if (categorySkills.length > 0) {
        filtered[category] = categorySkills;
      }
    });
    return filtered;
  }, [searchTerm]);

  const handleSkillToggle = (skillId) => {
    if (selectedSkills.includes(skillId)) {
      onChange(selectedSkills.filter((id) => id !== skillId));
    } else {
      onChange([...selectedSkills, skillId]);
    }
  };

  const handleSelectAll = (category) => {
    const categorySkills = skillCategories[category].map((s) => s.id);
    const allSelected = categorySkills.every((id) => selectedSkills.includes(id));

    if (allSelected) {
      onChange(selectedSkills.filter((id) => !categorySkills.includes(id)));
    } else {
      onChange([...new Set([...selectedSkills, ...categorySkills])]);
    }
  };

  const getSkillName = (skillId) => {
    const skill = allSkills.find((s) => s.id === skillId);
    return skill?.name || "";
  };

  const selectedSkillsList = selectedSkills.map((id) => getSkillName(id));

  return (
    <div className="skill-selector-container">
      <div className="skill-selector-header">
        <h3>🎯 Select Your Skills (Required - Minimum 1)</h3>
        <div className="selected-count">
          <span className="count-badge">{selectedSkills.length}</span>
          <span className="count-text">skills selected</span>
        </div>
      </div>

      {error && <div className="skill-error">{error}</div>}

      {/* Search Input */}
      <div className="skill-search">
        <input
          type="text"
          placeholder="🔍 Search skills..."
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            if (!expandedCategory) {
              setExpandedCategory(Object.keys(filteredSkills)[0]);
            }
          }}
          className="search-input"
        />
        {searchTerm && (
          <button
            className="clear-search"
            onClick={() => setSearchTerm("")}
            title="Clear search"
          >
            ✕
          </button>
        )}
      </div>

      {/* Skills by Category */}
      <div className="skills-categories">
        {Object.entries(
          Object.keys(filteredSkills).length > 0 ? filteredSkills : skillCategories
        ).map(([category, skills]) => (
          <div key={category} className="skill-category">
            <button
              className="category-header"
              onClick={() =>
                setExpandedCategory(expandedCategory === category ? null : category)
              }
            >
              <span className="category-name">{category}</span>
              <span className="category-count">
                ({skills.filter((s) =>
                  selectedSkills.includes(s.id)
                ).length}/{skills.length})
              </span>
              <span className={`expand-icon ${expandedCategory === category ? "open" : ""}`}>
                ▾
              </span>
            </button>

            {expandedCategory === category && (
              <div className="category-content">
                <button
                  className="select-all-btn"
                  onClick={() => handleSelectAll(category)}
                >
                  {skillCategories[category].every((s) =>
                    selectedSkills.includes(s.id)
                  )
                    ? "✓ Unselect All"
                    : "☐ Select All"}
                </button>

                <div className="skills-grid">
                  {skills.map((skill) => (
                    <label key={skill.id} className="skill-checkbox-wrapper">
                      <input
                        type="checkbox"
                        checked={selectedSkills.includes(skill.id)}
                        onChange={() => handleSkillToggle(skill.id)}
                        className="skill-checkbox"
                      />
                      <span className="skill-label">
                        <span className="skill-icon">{skill.icon}</span>
                        <span className="skill-name">{skill.name}</span>
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Selected Skills Display */}
      {selectedSkillsList.length > 0 && (
        <div className="selected-skills">
          <h4>📌 Selected Skills:</h4>
          <div className="selected-badges">
            {selectedSkillsList.map((skillName, idx) => (
              <span key={idx} className="skill-badge">
                {skillName}
                <button
                  className="remove-skill"
                  onClick={() =>
                    handleSkillToggle(
                      selectedSkills[selectedSkillsList.indexOf(skillName)]
                    )
                  }
                  title="Remove skill"
                >
                  ✕
                </button>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Info Box */}
      <div className="skill-info">
        <p>
          💡 <strong>Tip:</strong> Select the skills that best match your project
          requirements. Freelancers will filter projects by these skills.
        </p>
      </div>
    </div>
  );
}
