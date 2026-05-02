import { Router } from "express";
import { TranslationController } from "../controllers/translation.controller.js";
import { authenticateToken } from "../middlewares/auth.middleware.js";

const router = Router();

// All translation routes require authentication to prevent abuse
router.use(authenticateToken);

/**
 * @route POST /api/translate
 * @desc Translate text to target language
 * @access Private
 */
router.post("/", TranslationController.translateText);

/**
 * @route POST /api/translate/batch
 * @desc Translate multiple texts in batch
 * @access Private
 */
router.post("/batch", TranslationController.batchTranslate);

/**
 * @route POST /api/translate/page
 * @desc Translate page content (HTML or structured data)
 * @access Private
 */
router.post("/page", TranslationController.translatePage);

/**
 * @route GET /api/translate/languages
 * @desc Get supported languages from DeepL
 * @access Private
 */
router.get("/languages", TranslationController.getSupportedLanguages);

/**
 * @route GET /api/translate/usage
 * @desc Get DeepL API usage statistics
 * @access Private
 */
router.get("/usage", TranslationController.getUsage);

export default router;