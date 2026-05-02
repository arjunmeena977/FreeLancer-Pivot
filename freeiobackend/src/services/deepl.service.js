import axios from 'axios';

export class DeepLService {
    static apiKey = process.env.DEEPL_API_KEY;
    static baseUrl = process.env.DEEPL_BASE_URL || 'https://api-free.deepl.com/v2';

    /**
     * Get supported languages from DeepL
     */
    static async getSupportedLanguages() {
        try {
            if (!this.apiKey) {
                throw new Error('DeepL API key is not configured');
            }

            const response = await axios.get(`${this.baseUrl}/languages`, {
                params: {
                    auth_key: this.apiKey,
                    type: 'target'
                }
            });

            return response.data;
        } catch (error) {
            console.error('DeepL getSupportedLanguages error:', error);
            throw new Error(`Failed to get supported languages: ${error.message}`);
        }
    }

    /**
     * Translate text using DeepL API
     * @param {string|string[]} text - Text to translate (string or array of strings)
     * @param {string} targetLang - Target language code (e.g., 'en', 'es', 'fr')
     * @param {string} sourceLang - Source language code (optional, auto-detect if not provided)
     */
    static async translateText(text, targetLang, sourceLang = null) {
        try {
            if (!this.apiKey) {
                throw new Error('DeepL API key is not configured');
            }

            if (!text || !targetLang) {
                throw new Error('Text and target language are required');
            }

            // Convert target language to DeepL format
            const deeplTargetLang = this.convertToDeepLLangCode(targetLang);

            const params = {
                auth_key: this.apiKey,
                text: Array.isArray(text) ? text : [text],
                target_lang: deeplTargetLang,
                preserve_formatting: true,
                formality: 'default'
            };

            // Add source language if provided
            if (sourceLang) {
                params.source_lang = this.convertToDeepLLangCode(sourceLang);
            }

            const response = await axios.post(`${this.baseUrl}/translate`, null, {
                params,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                }
            });

            const translations = response.data.translations.map(t => t.text);
            return Array.isArray(text) ? translations : translations[0];
        } catch (error) {
            console.error('DeepL translateText error:', error);
            throw new Error(`Failed to translate text: ${error.message}`);
        }
    }

    /**
     * Batch translate multiple texts
     * @param {object[]} texts - Array of {text: string, targetLang: string, sourceLang?: string}
     */
    static async batchTranslate(texts) {
        try {
            if (!this.apiKey) {
                throw new Error('DeepL API key is not configured');
            }

            const results = [];

            // Group by target language for efficiency
            const groupedByLang = texts.reduce((acc, item) => {
                const key = `${item.sourceLang || 'auto'}-${item.targetLang}`;
                if (!acc[key]) acc[key] = [];
                acc[key].push(item);
                return acc;
            }, {});

            for (const [langPair, items] of Object.entries(groupedByLang)) {
                const [sourceLang, targetLang] = langPair.split('-');
                const batch = items.map(item => item.text);
                
                const translations = await this.translateText(
                    batch, 
                    targetLang, 
                    sourceLang === 'auto' ? null : sourceLang
                );

                items.forEach((item, index) => {
                    results.push({
                        original: item.text,
                        translated: translations[index],
                        sourceLang: sourceLang === 'auto' ? 'auto' : sourceLang,
                        targetLang: targetLang
                    });
                });
            }

            return results;
        } catch (error) {
            console.error('DeepL batchTranslate error:', error);
            throw new Error(`Failed to batch translate: ${error.message}`);
        }
    }

    /**
     * Convert ISO language codes to DeepL format
     */
    static convertToDeepLLangCode(langCode) {
        const langMap = {
            'en': 'EN',
            'es': 'ES',
            'fr': 'FR',
            'de': 'DE',
            'it': 'IT',
            'pt': 'PT',
            'ru': 'RU',
            'pl': 'PL',
            'tr': 'TR',
            'zh': 'ZH',
            'ja': 'JA',
            'ko': 'KO',
            'ar': 'AR',
            'th': 'TH',
            'vi': 'VI',
            'id': 'ID',
            'ms': 'MS',
            'nl': 'NL',
            'sv': 'SV',
            'da': 'DA',
            'no': 'NB',
            'fi': 'FI',
            'cs': 'CS',
            'sk': 'SK',
            'hu': 'HU',
            'ro': 'RO',
            'bg': 'BG',
            'hr': 'HR',
            'sl': 'SL',
            'et': 'ET',
            'lv': 'LV',
            'lt': 'LT',
            'uk': 'UK'
        };

        return langMap[langCode] || langCode.toUpperCase();
    }

    /**
     * Check DeepL API usage
     */
    static async getUsage() {
        try {
            if (!this.apiKey) {
                throw new Error('DeepL API key is not configured');
            }

            const response = await axios.get(`${this.baseUrl}/usage`, {
                params: {
                    auth_key: this.apiKey
                }
            });

            return response.data;
        } catch (error) {
            console.error('DeepL getUsage error:', error);
            throw new Error(`Failed to get API usage: ${error.message}`);
        }
    }
}