import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { Search, X, Loader, Zap } from "lucide-react";
import "./SearchBar.css";

export default function SearchBar({ 
  placeholder = "Search freelancers, projects, services...",
  variant = "default", // default, minimal, compact
  onSearch = null 
}) {
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [trending, setTrending] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const navigate = useNavigate();
  const dropdownRef = useRef(null);
  const inputRef = useRef(null);

  // Fetch suggestions
  useEffect(() => {
    const fetchSuggestions = async () => {
      if (query.length < 2) {
        setSuggestions([]);
        if (query.length === 0) {
          fetchTrending();
        }
        return;
      }

      setLoading(true);
      try {
        const response = await axios.get(`/api/search/suggestions`, {
          params: { q: query }
        });
        setSuggestions(response.data.data || []);
      } catch (error) {
        console.error("Error fetching suggestions:", error);
      } finally {
        setLoading(false);
      }
    };

    const debounceTimer = setTimeout(fetchSuggestions, 300);
    return () => clearTimeout(debounceTimer);
  }, [query]);

  // Fetch trending on mount
  useEffect(() => {
    fetchTrending();
  }, []);

  const fetchTrending = async () => {
    try {
      const response = await axios.get(`/api/search/trending`);
      setTrending(response.data.data || []);
    } catch (error) {
      console.error("Error fetching trending:", error);
    }
  };

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearch = (searchQuery) => {
    const finalQuery = searchQuery || query;
    if (!finalQuery.trim()) return;

    // Record search
    axios.post(`/api/search/record`, {
      keyword: finalQuery,
      searchType: "global",
    }).catch(err => console.error("Error recording search:", err));

    // Navigate to search results
    navigate(`/search?q=${encodeURIComponent(finalQuery)}`);
    setShowDropdown(false);
    setQuery("");

    if (onSearch) {
      onSearch(finalQuery);
    }
  };

  const handleKeyDown = (e) => {
    if (!showDropdown) {
      if (e.key === "Enter") {
        handleSearch();
      }
      return;
    }

    const allItems = query.length < 2 ? trending.map(t => t.keyword || t) : suggestions;
    
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setSelectedIndex(prev => 
          prev < allItems.length - 1 ? prev + 1 : prev
        );
        break;
      case "ArrowUp":
        e.preventDefault();
        setSelectedIndex(prev => prev > 0 ? prev - 1 : -1);
        break;
      case "Enter":
        e.preventDefault();
        if (selectedIndex >= 0 && allItems[selectedIndex]) {
          handleSearch(allItems[selectedIndex]);
        } else {
          handleSearch();
        }
        break;
      case "Escape":
        setShowDropdown(false);
        break;
      default:
        break;
    }
  };

  const displayItems = query.length < 2 
    ? trending.map(t => t.keyword || t).slice(0, 8)
    : suggestions.slice(0, 10);

  const classes = {
    default: "search-bar-default",
    minimal: "search-bar-minimal",
    compact: "search-bar-compact"
  };

  return (
    <div className={`search-bar-wrapper ${classes[variant]}`} ref={dropdownRef}>
      <div className="search-input-group">
        <Search size={20} className="search-icon" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setShowDropdown(true);
            setSelectedIndex(-1);
          }}
          onFocus={() => setShowDropdown(true)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="search-input"
          autoComplete="off"
        />
        {query && (
          <button
            className="clear-btn"
            onClick={() => {
              setQuery("");
              setShowDropdown(false);
              setSelectedIndex(-1);
              inputRef.current?.focus();
            }}
          >
            <X size={18} />
          </button>
        )}
        {loading && (
          <div className="loading-spinner">
            <Loader size={18} />
          </div>
        )}
      </div>

      {showDropdown && displayItems.length > 0 && (
        <div className="search-dropdown">
          {query.length < 2 && (
            <div className="dropdown-section">
              <div className="section-title">
                <Zap size={16} /> Trending Searches
              </div>
              <ul className="suggestions-list">
                {displayItems.map((item, index) => (
                  <li
                    key={index}
                    className={`suggestion-item ${selectedIndex === index ? 'selected' : ''}`}
                    onClick={() => handleSearch(item)}
                    onMouseEnter={() => setSelectedIndex(index)}
                  >
                    <Zap size={16} />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {query.length >= 2 && (
            <div className="dropdown-section">
              <div className="section-title">
                <Search size={16} /> Results for "{query}"
              </div>
              <ul className="suggestions-list">
                {displayItems.map((item, index) => (
                  <li
                    key={index}
                    className={`suggestion-item ${selectedIndex === index ? 'selected' : ''}`}
                    onClick={() => handleSearch(item)}
                    onMouseEnter={() => setSelectedIndex(index)}
                  >
                    <Search size={16} />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
