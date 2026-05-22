import { useState, useRef, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { LANGUAGES, formatLanguageLabel } from "@/data/preferences";
import { useDeepLTranslation } from "@/hooks/useDeepLTranslation";
import { triggerGoogleTranslate } from "@/utils/googleTranslate";
import "./languageSelector.css";

export default function LanguageSelector() {
  const { t, i18n } = useTranslation();
  const [selectedLanguage, setSelectedLanguage] = useState("en");
  const [isTranslating, setIsTranslating] = useState(false);
  const scrollContainerRef = useRef(null);
  
  const { 
    translateAndChangeLanguage, 
    isTranslating: deepLTranslating, 
    error: translationError 
  } = useDeepLTranslation();

  const handleLanguageChange = async (language) => {
    try {
      setIsTranslating(true);
      
      // Trigger Google Translate for the entire website
      triggerGoogleTranslate(language.code);
      
      // Use DeepL translation for enhanced language switching
      await translateAndChangeLanguage(language.code);

      // Update state and localStorage immediately (no popup)
      setSelectedLanguage(language.code);
      localStorage.setItem("selected_language", language.code);
      localStorage.setItem("selected_language_label", language.english);
      document.documentElement.lang = language.code;

      // Persist as preferred language on the user object as well
      const preferencePayload = {
        code: language.code,
        native: language.native,
        english: language.english,
      };
      localStorage.setItem("preferred_language", JSON.stringify(preferencePayload));
      const user = JSON.parse(localStorage.getItem("user") || "{}");
      user.preferred_language = preferencePayload;
      localStorage.setItem("user", JSON.stringify(user));

      // Trigger a global translation pass for any non-react text (TranslationObserver)
      // small delay to allow React render to update DOM
      setTimeout(() => {
        try {
          window.dispatchEvent(new Event('forceTranslate'));
          // Also trigger DeepL translation for dynamic content
          window.dispatchEvent(new CustomEvent('deepLTranslate', { 
            detail: { targetLanguage: language.code } 
          }));
        } catch (e) {
          // ignore in non-browser environments
        }
      }, 120);
    } catch (error) {
      console.error("Failed to change language:", error);
    } finally {
      setIsTranslating(false);
    }
  };

  // keep a ref for potential future enhancements (no slider behavior)

  useEffect(() => {
    let langToSet = 'en';
    const stored = localStorage.getItem("preferred_language");
    
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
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

    // Synchronize Google Translate with the React state
    if (langToSet === 'en') {
      // Clear Google Translate cookies to force English and prevent stale translations
      document.cookie = "googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
      document.cookie = "googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; domain=" + location.hostname + "; path=/;";
      document.cookie = "googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; domain=." + location.hostname + "; path=/;";
    } else {
      // If a different language was previously selected, trigger Google Translate
      setTimeout(() => triggerGoogleTranslate(langToSet), 500);
    }
  }, [i18n]);

  // no slider arrows; languages will wrap or overflow horizontally

  return (
    <div className="language-selector-bar notranslate">
      <div className="language-selector-wrapper">
        <div className="language-selector-header">
          <div className="language-heading">
            <h4>Select your preferred language</h4>
            <p>Choose a language shown in its original script and in English</p>
            {(isTranslating || deepLTranslating) && (
              <div className="translation-loading">
                <small>{t('languageSelector.translating', 'Translating...')}</small>
              </div>
            )}
            {translationError && (
              <div className="translation-error">
                <small style={{ color: 'red' }}>{translationError}</small>
              </div>
            )}
          </div>
        </div>

        <div className="language-slider-container">
          <div className="languages-list-wrapper" ref={scrollContainerRef}>
            <div className="languages-list">
              {LANGUAGES.map((lang) => (
                <button
                  key={lang.code}
                  className={`language-btn ${selectedLanguage === lang.code ? "active" : ""} ${(isTranslating || deepLTranslating) ? "translating" : ""}`}
                  onClick={() => handleLanguageChange(lang)}
                  title={formatLanguageLabel(lang)}
                  aria-pressed={selectedLanguage === lang.code}
                  disabled={isTranslating || deepLTranslating}
                >
                  <span className="lang-native">{lang.native}</span>
                  <span className="lang-english">{lang.english}</span>
                  {(isTranslating || deepLTranslating) && selectedLanguage === lang.code && (
                    <span className="translation-spinner">⟳</span>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
