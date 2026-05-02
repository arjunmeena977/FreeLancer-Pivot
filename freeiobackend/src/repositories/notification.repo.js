import { pool } from "../config/db.js";

export class NotificationRepo {
  // Create a new notification
  static async create(notification) {
    const query = `
      INSERT INTO notifications (
        user_id, type, title, message, reference_id, reference_type, is_read
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
    `;

    const values = [
      notification.user_id,
      notification.type,
      notification.title,
      notification.message,
      notification.reference_id,
      notification.reference_type,
      notification.is_read || false
    ];

    const result = await pool.query(query, values);
    return result.rows[0];
  }

  // Get all notifications for a user
  static async findByUser(user_id, limit = 50, offset = 0) {
    const query = `
      SELECT * FROM notifications
      WHERE user_id = $1
      ORDER BY created_at DESC
      LIMIT $2 OFFSET $3
    `;

    const result = await pool.query(query, [user_id, limit, offset]);
    return result.rows;
  }

  // Get unread count for a user
  static async getUnreadCount(user_id) {
    const query = `
      SELECT COUNT(*) as count FROM notifications
      WHERE user_id = $1 AND is_read = false
    `;

    const result = await pool.query(query, [user_id]);
    return parseInt(result.rows[0].count);
  }

  // Mark notification as read
  static async markAsRead(notification_id) {
    const query = `
      UPDATE notifications
      SET is_read = true, updated_at = CURRENT_TIMESTAMP
      WHERE notification_id = $1
      RETURNING *
    `;

    const result = await pool.query(query, [notification_id]);
    return result.rows[0];
  }

  // Mark all notifications as read for a user
  static async markAllAsRead(user_id) {
    const query = `
      UPDATE notifications
      SET is_read = true, updated_at = CURRENT_TIMESTAMP
      WHERE user_id = $1 AND is_read = false
      RETURNING *
    `;

    const result = await pool.query(query, [user_id]);
    return result.rows;
  }

  // Delete notification
  static async delete(notification_id) {
    const query = `DELETE FROM notifications WHERE notification_id = $1 RETURNING *`;
    const result = await pool.query(query, [notification_id]);
    return result.rows[0];
  }

  // Delete all notifications for a user
  static async deleteAllByUser(user_id) {
    const query = `DELETE FROM notifications WHERE user_id = $1`;
    await pool.query(query, [user_id]);
  }
}
