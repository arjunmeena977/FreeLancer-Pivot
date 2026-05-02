const CATEGORY_SEARCH_KEYWORDS = {
  "development & it": "development",
  "design & creative": "design",
  "digital marketing": "marketing",
  "writing & translation": "writing",
  "music & audio": "audio",
  "musics & audio": "audio",
  "video & animation": "video",
  "engineering & architecture": "engineering",
  "finance & accounting": "finance",
};

const normalize = (value = "") => value.trim().toLowerCase();

export const buildCategoryDetailsPath = ({ category, section, detail }) => {
  const params = new URLSearchParams();

  if (category) {
    params.set("category", category);
  }

  if (section) {
    params.set("section", section);
  }

  if (detail) {
    params.set("detail", detail);
  }

  const queryString = params.toString();
  return queryString ? `/category-details?${queryString}` : "/category-details";
};

export const getCategorySearchKeyword = (category = "") => {
  const normalizedCategory = normalize(category);
  return CATEGORY_SEARCH_KEYWORDS[normalizedCategory] || category;
};
