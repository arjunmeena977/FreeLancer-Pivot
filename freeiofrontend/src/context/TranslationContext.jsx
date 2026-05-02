import React, { createContext, useContext, useState, useCallback } from 'react';
import { useDeepLTranslation } from '../hooks/useDeepLTranslation';
import { useTranslation } from 'react-i18next';

const TranslationContext = createContext();

export const useTranslationService = () => {
  const context = useContext(TranslationContext);
  if (!context) {
    throw new Error('useTranslationService must be used within TranslationProvider');
  }
  return context;
};

export const TranslationProvider = ({ children }) => {
  const [cache, setCache] = useState(new Map());
  const [isPageTranslating, setIsPageTranslating] = useState(false);
  const { i18n } = useTranslation();
  const {
    translateText,
    batchTranslate,
    translatePage,
    getSupportedLanguages,
    isTranslating,
    error
  } = useDeepLTranslation();

  // Get cached translation
  const getCachedTranslation = useCallback((text, targetLang) => {
    const key = `${text}-${targetLang}`;
    return cache.get(key);
  }, [cache]);

  // Set cached translation
  const setCachedTranslation = useCallback((text, targetLang, translation) => {
    const key = `${text}-${targetLang}`;
    setCache(prev => new Map(prev.set(key, translation)));
  }, []);

  // Translate with caching
  const translateWithCache = useCallback(async (text, targetLang) => {
    if (!text || !targetLang) return text;

    // Check cache first
    const cached = getCachedTranslation(text, targetLang);
    if (cached) return cached;

    try {
      const translation = await translateText(text, targetLang);
      setCachedTranslation(text, targetLang, translation);
      return translation;
    } catch (error) {
      console.error('Translation failed:', error);
      return text; // Return original text on failure
    }
  }, [translateText, getCachedTranslation, setCachedTranslation]);

  // Translate page content with auto-detection
  const translatePageContent = useCallback(async (targetLang) => {
    setIsPageTranslating(true);
    
    try {
      // Find all translatable elements
      const translatableElements = document.querySelectorAll('[data-translate]');
      const textNodes = [];
      
      translatableElements.forEach(element => {
        if (element.textContent && element.textContent.trim()) {
          textNodes.push({
            element,
            originalText: element.textContent.trim(),
            targetLang
          });
        }
      });

      if (textNodes.length === 0) return;

      // Batch translate all texts
      const translations = await batchTranslate(
        textNodes.map(({ originalText, targetLang }) => ({
          text: originalText,
          targetLang
        }))
      );

      // Apply translations to elements
      translations.forEach((result, index) => {
        const { element } = textNodes[index];
        if (result.translated && result.translated !== result.original) {
          element.textContent = result.translated;
          // Store original text for potential restoration
          element.setAttribute('data-original-text', result.original);
        }
      });

    } catch (error) {
      console.error('Page translation failed:', error);
    } finally {
      setIsPageTranslating(false);
    }
  }, [batchTranslate]);

  // Auto-translate on language change
  React.useEffect(() => {
    const handleLanguageChange = (event) => {
      const targetLanguage = event.detail?.targetLanguage || i18n.language;
      if (targetLanguage && targetLanguage !== 'en') {
        translatePageContent(targetLanguage);
      }
    };

    window.addEventListener('deepLTranslate', handleLanguageChange);
    return () => window.removeEventListener('deepLTranslate', handleLanguageChange);
  }, [translatePageContent, i18n.language]);

  const value = {
    translateText: translateWithCache,
    batchTranslate,
    translatePage,
    translatePageContent,
    getSupportedLanguages,
    getCachedTranslation,
    setCachedTranslation,
    clearCache: () => setCache(new Map()),
    isTranslating,
    isPageTranslating,
    error,
    currentLanguage: i18n.language,
    cache: cache.size
  };

  return (
    <TranslationContext.Provider value={value}>
      {children}
    </TranslationContext.Provider>
  );
};

export default TranslationProvider;