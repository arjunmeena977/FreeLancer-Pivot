import { ToolsRepo } from "../repositories/tools.repo.js";

export class ToolsController {
  // --- Bookmarks ---
  static async addBookmark(req, res) {
    try {
      const user_id = req.user.user_id;
      const { project_id } = req.body;

      if (!project_id) {
        return res.status(400).json({ error: "Project ID is required" });
      }

      const bookmark = await ToolsRepo.addBookmark(user_id, project_id);
      return res.status(201).json({ success: true, data: bookmark });
    } catch (error) {
      console.error("[ToolsController.addBookmark]:", error);
      return res.status(500).json({ error: error.message });
    }
  }

  static async removeBookmark(req, res) {
    try {
      const user_id = req.user.user_id;
      const { project_id } = req.params;

      const removed = await ToolsRepo.removeBookmark(user_id, project_id);
      return res.status(200).json({ success: true, data: removed });
    } catch (error) {
      console.error("[ToolsController.removeBookmark]:", error);
      return res.status(500).json({ error: error.message });
    }
  }

  static async getMyBookmarks(req, res) {
    try {
      const user_id = req.user.user_id;
      const bookmarks = await ToolsRepo.findBookmarksByUser(user_id);
      return res.status(200).json({ success: true, data: bookmarks });
    } catch (error) {
      console.error("[ToolsController.getMyBookmarks]:", error);
      return res.status(500).json({ error: error.message });
    }
  }

  // --- Tasklists ---
  static async createTask(req, res) {
    try {
      const user_id = req.user.user_id;
      if (!req.body.title) {
        return res.status(400).json({ error: "Task title is required" });
      }
      const task = await ToolsRepo.createTask(user_id, req.body);
      return res.status(201).json({ success: true, data: task });
    } catch (error) {
      console.error("[ToolsController.createTask]:", error);
      return res.status(500).json({ error: error.message });
    }
  }

  static async getMyTasks(req, res) {
    try {
      const user_id = req.user.user_id;
      const tasks = await ToolsRepo.findTasksByUser(user_id);
      return res.status(200).json({ success: true, data: tasks });
    } catch (error) {
      console.error("[ToolsController.getMyTasks]:", error);
      return res.status(500).json({ error: error.message });
    }
  }

  static async updateTask(req, res) {
    try {
      const task_id = req.params.id;
      const updated = await ToolsRepo.updateTask(task_id, req.body);
      return res.status(200).json({ success: true, data: updated });
    } catch (error) {
      console.error("[ToolsController.updateTask]:", error);
      return res.status(500).json({ error: error.message });
    }
  }

  static async deleteTask(req, res) {
    try {
      const task_id = req.params.id;
      await ToolsRepo.deleteTask(task_id);
      return res.status(200).json({ success: true, message: "Task deleted successfully" });
    } catch (error) {
      console.error("[ToolsController.deleteTask]:", error);
      return res.status(500).json({ error: error.message });
    }
  }

  // --- Custom Lists ---
  static async createList(req, res) {
    try {
      const user_id = req.user.user_id;
      if (!req.body.name) {
        return res.status(400).json({ error: "List name is required" });
      }
      const list = await ToolsRepo.createList(user_id, req.body);
      return res.status(201).json({ success: true, data: list });
    } catch (error) {
      console.error("[ToolsController.createList]:", error);
      return res.status(500).json({ error: error.message });
    }
  }

  static async getMyLists(req, res) {
    try {
      const user_id = req.user.user_id;
      const lists = await ToolsRepo.findListsByUser(user_id);
      return res.status(200).json({ success: true, data: lists });
    } catch (error) {
      console.error("[ToolsController.getMyLists]:", error);
      return res.status(500).json({ error: error.message });
    }
  }

  static async updateList(req, res) {
    try {
      const list_id = req.params.id;
      const updated = await ToolsRepo.updateList(list_id, req.body);
      return res.status(200).json({ success: true, data: updated });
    } catch (error) {
      console.error("[ToolsController.updateList]:", error);
      return res.status(500).json({ error: error.message });
    }
  }

  static async deleteList(req, res) {
    try {
      const list_id = req.params.id;
      await ToolsRepo.deleteList(list_id);
      return res.status(200).json({ success: true, message: "List deleted successfully" });
    } catch (error) {
      console.error("[ToolsController.deleteList]:", error);
      return res.status(500).json({ error: error.message });
    }
  }

  // --- Feedback ---
  static async submitFeedback(req, res) {
    try {
      const user_id = req.user.user_id;
      if (!req.body.subject || !req.body.message) {
        return res.status(400).json({ error: "Subject and message are required" });
      }
      const feedback = await ToolsRepo.createFeedback(user_id, req.body);
      return res.status(201).json({ success: true, data: feedback });
    } catch (error) {
      console.error("[ToolsController.submitFeedback]:", error);
      return res.status(500).json({ error: error.message });
    }
  }

  static async getAllFeedback(req, res) {
    try {
      const feedbacks = await ToolsRepo.findAllFeedbacks();
      return res.status(200).json({ success: true, data: feedbacks });
    } catch (error) {
      console.error("[ToolsController.getAllFeedback]:", error);
      return res.status(500).json({ error: error.message });
    }
  }
}
