import { useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { api } from '../utils/api';

export const useDeepLTranslation = () => {
    const [isTranslating, setIsTranslating] = useState(false);
    const [error, setError] = useState(null);
    const { i18n } = useTranslation();
    
    const translateText = useCallback(async (text, targetLang, sourceLang = null) => {
        if (!text || !targetLang) {
            throw new Error('Text and target language are required');
        }

        setIsTranslating(true);
        setError(null);

        try {
            const response = await api.post('/translate', {
                text,
                targetLang,
                sourceLang
            });

            if (response.data.success) {
                return response.data.data.translated;
            } else {
                throw new Error(response.data.error || 'Translation failed');
            }
        } catch (err) {
            const errorMessage = err.response?.data?.error || err.message || 'Translation failed';
            setError(errorMessage);
            throw new Error(errorMessage);
        } finally {
            setIsTranslating(false);
        }
    }, []);

    const batchTranslate = useCallback(async (texts) => {
        if (!texts || !Array.isArray(texts) || texts.length === 0) {
            throw new Error('Texts array is required');
        }

        setIsTranslating(true);
        setError(null);

        try {
            const response = await api.post('/translate/batch', { texts });

            if (response.data.success) {
                return response.data.data;
            } else {
                throw new Error(response.data.error || 'Batch translation failed');
            }
        } catch (err) {
            const errorMessage = err.response?.data?.error || err.message || 'Batch translation failed';
            setError(errorMessage);
            throw new Error(errorMessage);
        } finally {
            setIsTranslating(false);
        }
    }, []);

    const translatePage = useCallback(async (content, targetLang, sourceLang = null) => {
        if (!content || !targetLang) {
            throw new Error('Content and target language are required');
        }

        setIsTranslating(true);
        setError(null);

        try {
            const response = await api.post('/translate/page', {
                content,
                targetLang,
                sourceLang
            });

            if (response.data.success) {
                return response.data.data.translated;
            } else {
                throw new Error(response.data.error || 'Page translation failed');
            }
        } catch (err) {
            const errorMessage = err.response?.data?.error || err.message || 'Page translation failed';
            setError(errorMessage);
            throw new Error(errorMessage);
        } finally {
            setIsTranslating(false);
        }
    }, []);

    const getSupportedLanguages = useCallback(async () => {
        setError(null);

        try {
            const response = await api.get('/translate/languages');

            if (response.data.success) {
                return response.data.data;
            } else {
                throw new Error(response.data.error || 'Failed to get supported languages');
            }
        } catch (err) {
            const errorMessage = err.response?.data?.error || err.message || 'Failed to get supported languages';
            setError(errorMessage);
            throw new Error(errorMessage);
        }
    }, []);

    const getUsage = useCallback(async () => {
        setError(null);

        try {
            const response = await api.get('/translate/usage');

            if (response.data.success) {
                return response.data.data;
            } else {
                throw new Error(response.data.error || 'Failed to get API usage');
            }
        } catch (err) {
            const errorMessage = err.response?.data?.error || err.message || 'Failed to get API usage';
            setError(errorMessage);
            throw new Error(errorMessage);
        }
    }, []);

    // Helper function to translate and change i18n language
    const translateAndChangeLanguage = useCallback(async (targetLang) => {
        try {
            // Change the i18n language
            await i18n.changeLanguage(targetLang);
            
            // Optionally store the preference
            localStorage.setItem('selectedLanguage', targetLang);
            
            return true;
        } catch (err) {
            const errorMessage = err.message || 'Language change failed';
            setError(errorMessage);
            throw new Error(errorMessage);
        }
    }, [i18n]);

    // Helper to get current language
    const getCurrentLanguage = useCallback(() => {
        return i18n.language;
    }, [i18n]);

    return {
        translateText,
        batchTranslate,
        translatePage,
        getSupportedLanguages,
        getUsage,
        translateAndChangeLanguage,
        getCurrentLanguage,
        isTranslating,
        error,
        clearError: () => setError(null)
    };
};