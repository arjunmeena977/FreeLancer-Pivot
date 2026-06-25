import { pool } from "../config/db.js";

export class ToolsRepo {
  // --- Bookmarks ---
  static async addBookmark(user_id, project_id) {
    const query = `
      INSERT INTO freelancer_bookmarks (user_id, project_id)
      VALUES ($1, $2)
      ON CONFLICT (user_id, project_id) DO NOTHING
      RETURNING *
    `;
    const result = await pool.query(query, [user_id, project_id]);
    return result.rows[0];
  }

  static async removeBookmark(user_id, project_id) {
    const query = `
      DELETE FROM freelancer_bookmarks 
      WHERE user_id = $1 AND project_id = $2
      RETURNING *
    `;
    const result = await pool.query(query, [user_id, project_id]);
    return result.rows[0];
  }

  static async findBookmarksByUser(user_id) {
    const query = `
      SELECT b.*, p.title as project_title, p.description as project_description, p.budget_min, p.budget_max, p.budget_type, p.status as project_status
      FROM freelancer_bookmarks b
      JOIN projects p ON b.project_id = p.project_id
      WHERE b.user_id = $1
      ORDER BY b.created_at DESC
    `;
    const result = await pool.query(query, [user_id]);
    return result.rows;
  }

  // --- Tasklists ---
  static async createTask(user_id, task) {
    const query = `
      INSERT INTO freelancer_tasklists (user_id, title, description, due_date)
      VALUES ($1, $2, $3, $4)
      RETURNING *
    `;
    const values = [user_id, task.title, task.description || null, task.due_date || null];
    const result = await pool.query(query, values);
    return result.rows[0];
  }

  static async findTasksByUser(user_id) {
    const query = `
      SELECT * FROM freelancer_tasklists
      WHERE user_id = $1
      ORDER BY created_at DESC
    `;
    const result = await pool.query(query, [user_id]);
    return result.rows;
  }

  static async updateTask(task_id, updates) {
    const fields = [];
    const values = [];
    let paramIndex = 1;

    Object.keys(updates).forEach((key) => {
      if (updates[key] !== undefined) {
        fields.push(`${key} = $${paramIndex}`);
        values.push(updates[key]);
        paramIndex++;
      }
    });

    fields.push(`updated_at = CURRENT_TIMESTAMP`);
    values.push(task_id);

    const query = `UPDATE freelancer_tasklists SET ${fields.join(', ')} WHERE task_id = $${paramIndex} RETURNING *`;
    const result = await pool.query(query, values);
    return result.rows[0];
  }

  static async deleteTask(task_id) {
    const query = `DELETE FROM freelancer_tasklists WHERE task_id = $1 RETURNING *`;
    const result = await pool.query(query, [task_id]);
    return result.rows[0];
  }

  // --- Custom Lists ---
  static async createList(user_id, list) {
    const query = `
      INSERT INTO freelancer_lists (user_id, name, description, items)
      VALUES ($1, $2, $3, $4)
      RETURNING *
    `;
    const values = [user_id, list.name, list.description || null, JSON.stringify(list.items || [])];
    const result = await pool.query(query, values);
    return result.rows[0];
  }

  static async findListsByUser(user_id) {
    const query = `
      SELECT * FROM freelancer_lists
      WHERE user_id = $1
      ORDER BY created_at DESC
    `;
    const result = await pool.query(query, [user_id]);
    return result.rows;
  }

  static async updateList(list_id, updates) {
    const fields = [];
    const values = [];
    let paramIndex = 1;

    Object.keys(updates).forEach((key) => {
      if (updates[key] !== undefined) {
        fields.push(`${key} = $${paramIndex}`);
        // If items are passed, stringify them
        if (key === 'items') {
          values.push(JSON.stringify(updates[key]));
        } else {
          values.push(updates[key]);
        }
        paramIndex++;
      }
    });

    fields.push(`updated_at = CURRENT_TIMESTAMP`);
    values.push(list_id);

    const query = `UPDATE freelancer_lists SET ${fields.join(', ')} WHERE list_id = $${paramIndex} RETURNING *`;
    const result = await pool.query(query, values);
    return result.rows[0];
  }

  static async deleteList(list_id) {
    const query = `DELETE FROM freelancer_lists WHERE list_id = $1 RETURNING *`;
    const result = await pool.query(query, [list_id]);
    return result.rows[0];
  }

  // --- Feedback ---
  static async createFeedback(user_id, feedback) {
    const query = `
      INSERT INTO freelancer_feedbacks (user_id, subject, message, rating)
      VALUES ($1, $2, $3, $4)
      RETURNING *
    `;
    const values = [user_id, feedback.subject, feedback.message, feedback.rating || null];
    const result = await pool.query(query, values);
    return result.rows[0];
  }

  static async findAllFeedbacks() {
    const query = `
      SELECT f.*, a.user_name, a.first_name, a.last_name
      FROM freelancer_feedbacks f
      JOIN accounts a ON f.user_id = a.user_id
      ORDER BY f.created_at DESC
    `;
    const result = await pool.query(query);
    return result.rows;
  }
}
