import { useState, useRef, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { LANGUAGES, formatLanguageLabel } from "@/data/preferences";
import { triggerGoogleTranslate } from "@/utils/googleTranslate";
import "./languageSelector.css";

export default function LanguageSelector() {
  const { t, i18n } = useTranslation();
  const [selectedLanguage, setSelectedLanguage] = useState("en");
  const scrollContainerRef = useRef(null);

  const handleLanguageChange = async (language) => {
    try {
      // 1. Change language via react-i18next (uses local JSON files if any)
      await i18n.changeLanguage(language.code);
      
      // 2. Trigger Google Translate script internally
      triggerGoogleTranslate(language.code);

      // 2. Update local state
      setSelectedLanguage(language.code);
      document.documentElement.lang = language.code;

      // 3. Save to localStorage
      localStorage.setItem("selected_language", language.code);
      localStorage.setItem("selected_language_label", language.english);

      const preferencePayload = {
        code: language.code,
        native: language.native,
        english: language.english,
      };
      localStorage.setItem("preferred_language", JSON.stringify(preferencePayload));
      
      const userStr = localStorage.getItem("user");
      if (userStr) {
        const user = JSON.parse(userStr);
        user.preferred_language = preferencePayload;
        localStorage.setItem("user", JSON.stringify(user));
      }
    } catch (error) {
      console.error("Failed to change language:", error);
    }
  };

  useEffect(() => {
    let langToSet = 'en';
    const storedPref = localStorage.getItem("preferred_language");
    
    if (storedPref) {
      try {
        const parsed = JSON.parse(storedPref);
        if (parsed?.code) {
          langToSet = parsed.code;
        }
      } catch (e) {
        console.error("Failed to parse preferred_language", e);
      }
    } else {
      const fallback = localStorage.getItem("selected_language");
      if (fallback) {
        langToSet = fallback;
      }
    }

    setSelectedLanguage(langToSet);
    document.documentElement.lang = langToSet;
    i18n.changeLanguage(langToSet);

    // Sync google translate widget with our default/stored state
    const syncGoogleTranslate = () => {
      triggerGoogleTranslate(langToSet);
    };
    
    // Google translate might take a moment to inject its dropdown
    setTimeout(syncGoogleTranslate, 1000);
    setTimeout(syncGoogleTranslate, 3000); // fallback if it loads slower
  }, [i18n]);

  return (
    <div className="top-language-bar notranslate">
      <div className="top-language-label">
        Preferred Language <span className="arrow">→</span>
      </div>
      
      <div className="top-language-list-wrapper">
        <div className="top-language-list" ref={scrollContainerRef}>
          {LANGUAGES.map((lang) => (
            <button
              key={lang.code}
              className={`top-lang-btn ${selectedLanguage === lang.code ? "active" : ""}`}
              onClick={() => handleLanguageChange(lang)}
              title={formatLanguageLabel(lang)}
              aria-pressed={selectedLanguage === lang.code}
            >
              <span className="lang-native-text">{lang.native}</span>
              <span className="lang-english-text">{lang.english}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
