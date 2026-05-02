// Skill Management Service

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
  Design: [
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
  Other: [
    { id: 31, name: "WordPress", icon: "📄" },
    { id: 32, name: "Data Analysis", icon: "📊" },
    { id: 33, name: "Machine Learning", icon: "🤖" },
    { id: 34, name: "Video Editing", icon: "🎬" },
    { id: 35, name: "3D Modeling", icon: "🎭" },
  ],
};

/**
 * Get all skills from all categories
 * @returns {Array} Array of all skills
 */
export const getAllSkills = () => {
  return Object.values(skillCategories).flat();
};

/**
 * Get skill categories
 * @returns {Object} Object with categories as keys and skills as values
 */
export const getSkillCategories = () => {
  return skillCategories;
};

/**
 * Get skill by ID
 * @param {number} skillId - The skill ID
 * @returns {Object} Skill object or null
 */
export const getSkillById = (skillId) => {
  const skill = getAllSkills().find((s) => s.id === skillId);
  return skill || null;
};

/**
 * Get multiple skills by IDs
 * @param {Array} skillIds - Array of skill IDs
 * @returns {Array} Array of skill objects
 */
export const getSkillsByIds = (skillIds = []) => {
  return skillIds
    .map((id) => getSkillById(id))
    .filter((skill) => skill !== null);
};

/**
 * Validate if at least minimum skills are selected
 * @param {Array} selectedSkillIds - Array of selected skill IDs
 * @param {number} minimum - Minimum required skills (default 1)
 * @returns {Object} { isValid: boolean, message: string }
 */
export const validateSkillSelection = (selectedSkillIds = [], minimum = 1) => {
  if (!Array.isArray(selectedSkillIds)) {
    return {
      isValid: false,
      message: "Skills must be an array",
    };
  }

  if (selectedSkillIds.length < minimum) {
    return {
      isValid: false,
      message: `Please select at least ${minimum} skill${minimum > 1 ? "s" : ""}`,
    };
  }

  // Validate that all IDs are valid skills
  const invalidIds = selectedSkillIds.filter((id) => !getSkillById(id));
  if (invalidIds.length > 0) {
    return {
      isValid: false,
      message: `Invalid skill IDs: ${invalidIds.join(", ")}`,
    };
  }

  return {
    isValid: true,
    message: "Skills are valid",
  };
};

/**
 * Search skills by name
 * @param {string} searchTerm - Search term
 * @returns {Array} Filtered array of skills
 */
export const searchSkills = (searchTerm = "") => {
  if (!searchTerm) return getAllSkills();

  const term = searchTerm.toLowerCase();
  return getAllSkills().filter((skill) =>
    skill.name.toLowerCase().includes(term)
  );
};

/**
 * Get skills by category
 * @param {string} categoryName - Category name
 * @returns {Array} Array of skills in category
 */
export const getSkillsByCategory = (categoryName) => {
  return skillCategories[categoryName] || [];
};

/**
 * Get category of a skill
 * @param {number} skillId - Skill ID
 * @returns {string} Category name or null
 */
export const getCategoryOfSkill = (skillId) => {
  for (const [category, skills] of Object.entries(skillCategories)) {
    if (skills.find((s) => s.id === skillId)) {
      return category;
    }
  }
  return null;
};

/**
 * Format skills for display (convert IDs to names)
 * @param {Array} skillIds - Array of skill IDs
 * @returns {Array} Array of skill names
 */
export const formatSkillsForDisplay = (skillIds = []) => {
  return getSkillsByIds(skillIds).map((skill) => skill.name);
};

/**
 * Get skill count by category
 * @param {Array} skillIds - Array of skill IDs
 * @returns {Object} Object with category names as keys and counts as values
 */
export const getSkillCountByCategory = (skillIds = []) => {
  const counts = {};
  const skills = getSkillsByIds(skillIds);

  skills.forEach((skill) => {
    const category = getCategoryOfSkill(skill.id);
    if (category) {
      counts[category] = (counts[category] || 0) + 1;
    }
  });

  return counts;
};

/**
 * Validate skill data structure
 * @param {Object} skillData - Skill object to validate
 * @returns {Object} { isValid: boolean, errors: Array }
 */
export const validateSkillData = (skillData) => {
  const errors = [];

  if (!skillData.id || typeof skillData.id !== "number") {
    errors.push("Skill ID must be a valid number");
  }

  if (!skillData.name || typeof skillData.name !== "string") {
    errors.push("Skill name must be a valid string");
  }

  if (skillData.name && skillData.name.length > 50) {
    errors.push("Skill name cannot exceed 50 characters");
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

/**
 * Save selected skills to localStorage
 * @param {string} key - Storage key
 * @param {Array} skillIds - Array of skill IDs to save
 * @returns {boolean} Success status
 */
export const saveSkillsToStorage = (key, skillIds = []) => {
  try {
    localStorage.setItem(key, JSON.stringify(skillIds));
    return true;
  } catch (error) {
    console.error("Error saving skills to localStorage:", error);
    return false;
  }
};

/**
 * Get selected skills from localStorage
 * @param {string} key - Storage key
 * @returns {Array} Array of skill IDs or empty array
 */
export const getSkillsFromStorage = (key) => {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error("Error retrieving skills from localStorage:", error);
    return [];
  }
};

/**
 * Clear skills from localStorage
 * @param {string} key - Storage key
 * @returns {boolean} Success status
 */
export const clearSkillsFromStorage = (key) => {
  try {
    localStorage.removeItem(key);
    return true;
  } catch (error) {
    console.error("Error clearing skills from localStorage:", error);
    return false;
  }
};

export default {
  getAllSkills,
  getSkillCategories,
  getSkillById,
  getSkillsByIds,
  validateSkillSelection,
  searchSkills,
  getSkillsByCategory,
  getCategoryOfSkill,
  formatSkillsForDisplay,
  getSkillCountByCategory,
  validateSkillData,
  saveSkillsToStorage,
  getSkillsFromStorage,
  clearSkillsFromStorage,
};
