import express from "express";
import { authenticateToken } from "../middlewares/auth.middleware.js";
import { ToolsController } from "../controllers/tools.controller.js";

const router = express.Router();

// Bookmarks routes
router.post("/bookmarks", authenticateToken, ToolsController.addBookmark);
router.delete("/bookmarks/:project_id", authenticateToken, ToolsController.removeBookmark);
router.get("/bookmarks", authenticateToken, ToolsController.getMyBookmarks);

// Tasklist routes
router.post("/tasks", authenticateToken, ToolsController.createTask);
router.get("/tasks", authenticateToken, ToolsController.getMyTasks);
router.put("/tasks/:id", authenticateToken, ToolsController.updateTask);
router.delete("/tasks/:id", authenticateToken, ToolsController.deleteTask);

// Custom lists routes
router.post("/lists", authenticateToken, ToolsController.createList);
router.get("/lists", authenticateToken, ToolsController.getMyLists);
router.put("/lists/:id", authenticateToken, ToolsController.updateList);
router.delete("/lists/:id", authenticateToken, ToolsController.deleteList);

// Feedback routes
router.post("/feedback", authenticateToken, ToolsController.submitFeedback);
router.get("/feedback", authenticateToken, ToolsController.getAllFeedback); // Admin or info route

export default router;
