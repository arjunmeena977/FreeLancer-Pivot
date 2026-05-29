import { useState, useEffect } from 'react';
import { useTranslationService } from '../context/TranslationContext';
import { useTranslation } from 'react-i18next';
import PropTypes from 'prop-types';

/**
 * TranslateText Component - Automatically translates text using DeepL API
 * 
 * @param {string} text - The text to translate
 * @param {string} targetLang - Target language code (optional, uses current i18n language)
 * @param {string} sourceLang - Source language code (optional, auto-detect)
 * @param {string} fallback - Fallback text if translation fails
 * @param {boolean} cache - Whether to cache translations (default: true)
 * @param {React.ComponentType} component - Component to wrap the text (default: span)
 * @param {Object} componentProps - Props to pass to the wrapper component
 */
const TranslateText = ({ 
  text, 
  targetLang, 
  sourceLang, 
  fallback, 
  cache = true,
  component: Component = 'span',
  children,
  ...componentProps 
}) => {
  const [translatedText, setTranslatedText] = useState(text || children);
  const [isLoading, setIsLoading] = useState(false);
  const { translateText, getCachedTranslation } = useTranslationService();
  const { i18n } = useTranslation();

  const sourceText = text || children;
  const currentTargetLang = targetLang || i18n.language;

  useEffect(() => {
    const performTranslation = async () => {
      if (!sourceText || currentTargetLang === 'en' || currentTargetLang === sourceLang) {
        setTranslatedText(sourceText);
        return;
      }

      // Check cache if enabled
      if (cache) {
        const cached = getCachedTranslation(sourceText, currentTargetLang);
        if (cached) {
          setTranslatedText(cached);
          return;
        }
      }

      setIsLoading(true);
      
      try {
        const result = await translateText(sourceText, currentTargetLang, sourceLang);
        setTranslatedText(result || fallback || sourceText);
      } catch (error) {
        console.warn('Translation failed for text:', sourceText, error.message);
        setTranslatedText(fallback || sourceText);
      } finally {
        setIsLoading(false);
      }
    };

    performTranslation();
  }, [sourceText, currentTargetLang, sourceLang, translateText, getCachedTranslation, cache, fallback]);

  const displayText = isLoading && !translatedText ? sourceText : translatedText;
  
  return (
    <Component 
      {...componentProps}
      data-translate="true"
      data-original={sourceText}
      className={`${componentProps.className || ''} ${isLoading ? 'translating' : ''}`}
    >
      {displayText}
    </Component>
  );
};

TranslateText.propTypes = {
  text: PropTypes.string,
  targetLang: PropTypes.string,
  sourceLang: PropTypes.string,
  fallback: PropTypes.string,
  cache: PropTypes.bool,
  component: PropTypes.oneOfType([PropTypes.string, PropTypes.elementType]),
  children: PropTypes.node,
};

export default TranslateText;