import { NotificationService } from "../services/notification.service.js";

export class NotificationController {
  static async getNotifications(req, res) {
    try {
      const user_id = req.user.user_id;
      const { limit = 50, offset = 0 } = req.query;
      
      const notifications = await NotificationService.getUserNotifications(
        user_id, 
        parseInt(limit), 
        parseInt(offset)
      );
      
      return res.status(200).json(notifications);
    } catch (error) {
      console.error("[NotificationController.getNotifications]:", error);
      return res.status(500).json({ error: error.message });
    }
  }

  static async getUnreadCount(req, res) {
    try {
      const user_id = req.user.user_id;
      const count = await NotificationService.getUnreadCount(user_id);
      
      return res.status(200).json({ count });
    } catch (error) {
      console.error("[NotificationController.getUnreadCount]:", error);
      return res.status(500).json({ error: error.message });
    }
  }

  static async markAsRead(req, res) {
    try {
      const { id } = req.params;
      const notification = await NotificationService.markAsRead(id);
      
      return res.status(200).json(notification);
    } catch (error) {
      console.error("[NotificationController.markAsRead]:", error);
      return res.status(500).json({ error: error.message });
    }
  }

  static async markAllAsRead(req, res) {
    try {
      const user_id = req.user.user_id;
      const notifications = await NotificationService.markAllAsRead(user_id);
      
      return res.status(200).json({ 
        message: "All notifications marked as read",
        count: notifications.length 
      });
    } catch (error) {
      console.error("[NotificationController.markAllAsRead]:", error);
      return res.status(500).json({ error: error.message });
    }
  }

  static async deleteNotification(req, res) {
    try {
      const { id } = req.params;
      await NotificationService.deleteNotification(id);
      
      return res.status(200).json({ message: "Notification deleted successfully" });
    } catch (error) {
      console.error("[NotificationController.deleteNotification]:", error);
      return res.status(500).json({ error: error.message });
    }
  }
}
