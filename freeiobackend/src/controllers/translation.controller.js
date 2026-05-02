import { DeepLService } from "../services/deepl.service.js";

export class TranslationController {
    /**
     * Translate text
     * POST /api/translate
     */
    static async translateText(req, res) {
        try {
            const { text, targetLang, sourceLang } = req.body;

            if (!text || !targetLang) {
                return res.status(400).json({
                    success: false,
                    error: "Text and target language are required"
                });
            }

            const translated = await DeepLService.translateText(text, targetLang, sourceLang);

            res.json({
                success: true,
                data: {
                    original: text,
                    translated: translated,
                    targetLang: targetLang,
                    sourceLang: sourceLang || 'auto'
                }
            });
        } catch (error) {
            console.error("Translation error:", error);
            res.status(500).json({
                success: false,
                error: error.message || "Translation failed"
            });
        }
    }

    /**
     * Batch translate multiple texts
     * POST /api/translate/batch
     */
    static async batchTranslate(req, res) {
        try {
            const { texts } = req.body;

            if (!texts || !Array.isArray(texts) || texts.length === 0) {
                return res.status(400).json({
                    success: false,
                    error: "Texts array is required"
                });
            }

            // Validate each text object
            for (const item of texts) {
                if (!item.text || !item.targetLang) {
                    return res.status(400).json({
                        success: false,
                        error: "Each text object must have 'text' and 'targetLang' properties"
                    });
                }
            }

            const results = await DeepLService.batchTranslate(texts);

            res.json({
                success: true,
                data: results
            });
        } catch (error) {
            console.error("Batch translation error:", error);
            res.status(500).json({
                success: false,
                error: error.message || "Batch translation failed"
            });
        }
    }

    /**
     * Get supported languages
     * GET /api/translate/languages
     */
    static async getSupportedLanguages(req, res) {
        try {
            const languages = await DeepLService.getSupportedLanguages();

            res.json({
                success: true,
                data: languages
            });
        } catch (error) {
            console.error("Get languages error:", error);
            res.status(500).json({
                success: false,
                error: error.message || "Failed to get supported languages"
            });
        }
    }

    /**
     * Get API usage statistics
     * GET /api/translate/usage
     */
    static async getUsage(req, res) {
        try {
            const usage = await DeepLService.getUsage();

            res.json({
                success: true,
                data: usage
            });
        } catch (error) {
            console.error("Get usage error:", error);
            res.status(500).json({
                success: false,
                error: error.message || "Failed to get API usage"
            });
        }
    }

    /**
     * Translate page content (for automatic page translation)
     * POST /api/translate/page
     */
    static async translatePage(req, res) {
        try {
            const { content, targetLang, sourceLang } = req.body;

            if (!content || !targetLang) {
                return res.status(400).json({
                    success: false,
                    error: "Content and target language are required"
                });
            }

            // Extract text from HTML or structured content
            let textsToTranslate = [];

            if (typeof content === 'string') {
                // Simple text content
                textsToTranslate = [{ text: content, targetLang, sourceLang }];
            } else if (Array.isArray(content)) {
                // Array of text elements
                textsToTranslate = content.map(text => ({
                    text,
                    targetLang,
                    sourceLang
                }));
            } else if (typeof content === 'object') {
                // Structured content object
                textsToTranslate = Object.keys(content).map(key => ({
                    text: content[key],
                    targetLang,
                    sourceLang,
                    key
                }));
            }

            const results = await DeepLService.batchTranslate(textsToTranslate);

            // Reconstruct the response based on input format
            let translatedContent;

            if (typeof content === 'string') {
                translatedContent = results[0].translated;
            } else if (Array.isArray(content)) {
                translatedContent = results.map(r => r.translated);
            } else if (typeof content === 'object') {
                translatedContent = {};
                results.forEach((result, index) => {
                    const key = textsToTranslate[index].key;
                    translatedContent[key] = result.translated;
                });
            }

            res.json({
                success: true,
                data: {
                    original: content,
                    translated: translatedContent,
                    targetLang: targetLang,
                    sourceLang: sourceLang || 'auto'
                }
            });
        } catch (error) {
            console.error("Page translation error:", error);
            res.status(500).json({
                success: false,
                error: error.message || "Page translation failed"
            });
        }
    }
}