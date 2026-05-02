import { pool } from "../config/db.js";
import { MessageValidator } from "../utils/messageValidation.js";

export class MessageRepo {
  static async createConversation(conversation) {
    const query = `
      INSERT INTO conversations (project_id, participant_1, participant_2)
      VALUES ($1, $2, $3)
      ON CONFLICT (project_id, participant_1, participant_2) 
      DO UPDATE SET updated_at = CURRENT_TIMESTAMP
      RETURNING *
    `;

    const values = [
      conversation.project_id,
      conversation.participant_1,
      conversation.participant_2
    ];

    const result = await pool.query(query, values);
    return result.rows[0];
  }

  static async findConversationsByUser(user_id) {
    const result = await pool.query(
      `SELECT c.*, 
        p.title as project_title,
        CASE 
          WHEN c.participant_1 = $1 THEN a2.user_name
          ELSE a1.user_name
        END as other_user_name,
        CASE 
          WHEN c.participant_1 = $1 THEN c.unread_count_p1
          ELSE c.unread_count_p2
        END as unread_count
       FROM conversations c
       LEFT JOIN projects p ON c.project_id = p.project_id
       LEFT JOIN accounts a1 ON c.participant_1 = a1.user_id
       LEFT JOIN accounts a2 ON c.participant_2 = a2.user_id
       WHERE c.participant_1 = $1 OR c.participant_2 = $1
       ORDER BY c.last_message_at DESC NULLS LAST, c.created_at DESC`,
      [user_id]
    );
    return result.rows;
  }

  static async findConversationById(conversation_id) {
    const result = await pool.query(
      `SELECT * FROM conversations WHERE conversation_id = $1`,
      [conversation_id]
    );
    return result.rows[0] || null;
  }

  static async createMessage(message) {
    const normalizedText = typeof message.message_text === 'string' ? message.message_text.trim() : '';
    const normalizedAttachments = Array.isArray(message.attachments) ? message.attachments : [];

    if (!normalizedText && normalizedAttachments.length === 0) {
      throw new Error('Message text or attachment is required');
    }

    let sanitizedMessage = null;
    if (normalizedText) {
      const validation = MessageValidator.validateMessage(normalizedText);
      if (!validation.valid) {
        throw new Error(validation.message);
      }
      sanitizedMessage = validation.sanitizedMessage;
    }

    const serializedAttachments = normalizedAttachments.map((attachment) => {
      if (typeof attachment === 'string') return attachment;
      try {
        return JSON.stringify(attachment);
      } catch {
        return String(attachment || '');
      }
    });

    const query = `
      INSERT INTO messages (conversation_id, sender_id, message_text, attachments)
      VALUES ($1, $2, $3, $4)
      RETURNING *
    `;

    const values = [
      message.conversation_id,
      message.sender_id,
      sanitizedMessage,
      serializedAttachments
    ];

    const result = await pool.query(query, values);
    
    const lastMessagePreview = sanitizedMessage || (serializedAttachments.length > 0
      ? `${serializedAttachments.length} attachment${serializedAttachments.length > 1 ? 's' : ''}`
      : '');

    // Update conversation last message
    await pool.query(
      `UPDATE conversations 
       SET last_message = $1, last_message_at = CURRENT_TIMESTAMP,
           unread_count_p1 = CASE WHEN participant_1 != $2 THEN unread_count_p1 + 1 ELSE unread_count_p1 END,
           unread_count_p2 = CASE WHEN participant_2 != $2 THEN unread_count_p2 + 1 ELSE unread_count_p2 END
       WHERE conversation_id = $3`,
      [lastMessagePreview, message.sender_id, message.conversation_id]
    );

    return result.rows[0];
  }

  static async findMessagesByConversation(conversation_id, limit = 50, offset = 0) {
    const result = await pool.query(
      `SELECT m.*, a.user_name as sender_name
       FROM messages m
       LEFT JOIN accounts a ON m.sender_id = a.user_id
       WHERE m.conversation_id = $1
       ORDER BY m.created_at DESC
       LIMIT $2 OFFSET $3`,
      [conversation_id, limit, offset]
    );
    return result.rows;
  }

  static async findMessageByIdInConversation(message_id, conversation_id) {
    const result = await pool.query(
      `SELECT m.*, a.user_name as sender_name
       FROM messages m
       LEFT JOIN accounts a ON m.sender_id = a.user_id
       WHERE m.message_id = $1 AND m.conversation_id = $2
       LIMIT 1`,
      [message_id, conversation_id]
    );

    return result.rows[0] || null;
  }

  static async markAsRead(conversation_id, user_id) {
    await pool.query(
      `UPDATE conversations
       SET unread_count_p1 = CASE WHEN participant_1 = $2 THEN 0 ELSE unread_count_p1 END,
           unread_count_p2 = CASE WHEN participant_2 = $2 THEN 0 ELSE unread_count_p2 END
       WHERE conversation_id = $1`,
      [conversation_id, user_id]
    );

    await pool.query(
      `UPDATE messages
       SET is_read = true, read_at = CURRENT_TIMESTAMP
       WHERE conversation_id = $1 AND sender_id != $2 AND is_read = false`,
      [conversation_id, user_id]
    );
  }
}
