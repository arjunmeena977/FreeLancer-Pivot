import { momney } from "@/data/footer";
import { LANGUAGES } from "@/data/preferences";
import { useState, useEffect } from "react";
import { useDeepLTranslation } from "@/hooks/useDeepLTranslation";
import { useTranslation } from "react-i18next";
import { triggerGoogleTranslate } from "@/utils/googleTranslate";

export default function FooterSelect2() {
  const [getMoneySelect, setMoneySelect] = useState("Euro");
  const { t, i18n } = useTranslation();
  
  // Default to English object initially
  const [getLanSelect, setLanSelect] = useState(LANGUAGES.find(l => l.code === "en") || LANGUAGES[2]);
  
  const { 
    translateAndChangeLanguage, 
    isTranslating: deepLTranslating 
  } = useDeepLTranslation();

  // On mount and when language changes externally, sync the selected language
  useEffect(() => {
    const fallback = localStorage.getItem("selected_language") || "en";
    const currentLang = LANGUAGES.find(l => l.code === fallback) || LANGUAGES.find(l => l.code === "en");
    setLanSelect(currentLang);
    
    // Attempt to sync Google Translate on mount if needed (delayed to allow script to load)
    setTimeout(() => {
      triggerGoogleTranslate(fallback);
    }, 1500);
  }, [i18n.language]);

  const handleLanguageChange = async (language) => {
    try {
      setLanSelect(language);
      
      // Trigger Google Translate for the entire website
      triggerGoogleTranslate(language.code);
      
      // Use DeepL translation for enhanced language switching
      await translateAndChangeLanguage(language.code);

      // Update state and localStorage immediately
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
      setTimeout(() => {
        try {
          window.dispatchEvent(new Event('forceTranslate'));
          window.dispatchEvent(new CustomEvent('deepLTranslate', { 
            detail: { targetLanguage: language.code } 
          }));
        } catch (e) {}
      }, 120);
    } catch (error) {
      console.error("Failed to change language:", error);
    }
  };

  return (
    <>
      <ul className="p-0 m-0 notranslate">
        <li className="list-inline-item">
          <div className="dropdown bootstrap-select show-tick">
            <button
              type="button"
              className="btn dropdown-toggle btn-light"
              data-bs-toggle="dropdown"
            >
              <div className="filter-option">
                <div className="filter-option-inner">
                  <div className="filter-option-inner-inner">
                    {getMoneySelect}
                  </div>
                </div>
              </div>
            </button>
            <div className="dropdown-menu ">
              <div className="inner show">
                <ul className="dropdown-menu inner show">
                  {momney.map((item, index) => (
                    <li
                      key={index}
                      className={
                        getMoneySelect === item ? "selected active" : ""
                      }
                      onClick={() => setMoneySelect(item)}
                    >
                      <a className="dropdown-item" id={`bs-select-2-${index}`}>
                        <span className=" bs-ok-default check-mark" />
                        <span className="text">{item}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </li>
        <li className="list-inline-item">
          <div className="dropdown bootstrap-select show-tick">
            <button
              type="button"
              className={`btn dropdown-toggle btn-light ${deepLTranslating ? "translating" : ""}`}
              data-bs-toggle="dropdown"
              disabled={deepLTranslating}
            >
              <div className="filter-option">
                <div className="filter-option-inner">
                  <div className="filter-option-inner-inner">
                    {getLanSelect?.english || "English"}
                    {deepLTranslating && " (Translating...)"}
                  </div>
                </div>
              </div>
            </button>
            <div className="dropdown-menu ">
              <div className="inner show">
                <ul className="dropdown-menu inner show">
                  {LANGUAGES.map((item, index) => (
                    <li
                      key={item.code}
                      className={getLanSelect?.code === item.code ? "selected active" : ""}
                      onClick={() => handleLanguageChange(item)}
                    >
                      <a className="dropdown-item" id={`bs-select-3-${index}`}>
                        <span className="bs-ok-default check-mark" />
                        <span className="text">{item.native} - {item.english}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </li>
      </ul>
    </>
  );
}
