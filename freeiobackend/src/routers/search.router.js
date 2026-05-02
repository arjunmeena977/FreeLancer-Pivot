import express from "express";
import { SearchController } from "../controllers/search.controller.js";
import { authenticateToken } from "../middlewares/auth.middleware.js";

const router = express.Router();

// Public search endpoints
router.get("/", SearchController.globalSearch);
router.get("/suggestions", SearchController.searchSuggestions);
router.get("/trending", SearchController.getTrendingSearches);

// Protected search endpoints
router.post("/record", authenticateToken, SearchController.recordSearch);
router.get("/history", authenticateToken, SearchController.getSearchHistory);
router.delete("/history", authenticateToken, SearchController.clearSearchHistory);

export default router;
