import { MessageRepo } from "../repositories/message.repo.js";
import { emitNewMessage, emitConversationUpdate } from "../services/socket.service.js";
import { SubscriptionRepo } from "../repositories/subscription.repo.js";
import fs from "fs";
import path from "path";

function getRequestUserId(req) {
  return req?.user?.id || req?.user?.user_id || null;
}

function parseStoredAttachment(attachment) {
  if (!attachment) return null;

  if (typeof attachment === 'object') {
    return attachment;
  }

  if (typeof attachment === 'string') {
    try {
      const parsed = JSON.parse(attachment);
      if (parsed && typeof parsed === 'object') {
        return parsed;
      }
    } catch {
      return {
        file_url: attachment,
      };
    }

    return {
      file_url: attachment,
    };
  }

  return null;
}

function getDisplayFileName(attachment) {
  const explicitName = attachment?.file_name || attachment?.original_name || attachment?.name;
  if (explicitName) return explicitName;

  const sourcePath = attachment?.file_url || attachment?.url || attachment?.storage_path || '';
  if (!sourcePath) return 'attachment';
  return path.basename(sourcePath);
}

function mapMessageAttachments(message) {
  const rawAttachments = Array.isArray(message?.attachments) ? message.attachments : [];
  const conversationId = message?.conversation_id;
  const messageId = message?.message_id;

  const mapped = rawAttachments
    .map((item, index) => {
      const parsed = parseStoredAttachment(item);
      if (!parsed) return null;

      const fileUrl = parsed.file_url || parsed.url || null;

      return {
        file_url: fileUrl,
        file_name: getDisplayFileName(parsed),
        mime_type: parsed.mime_type || null,
        file_size: parsed.file_size || null,
        download_url: conversationId && messageId
          ? `/api/messages/conversations/${conversationId}/messages/${messageId}/attachments/${index}/download`
          : null,
      };
    })
    .filter(Boolean);

  return {
    ...message,
    attachments: mapped,
  };
}

function resolveAttachmentDiskPath(attachment) {
  const uploadsRoot = path.resolve(process.cwd(), 'uploads');
  const candidate = attachment?.storage_path
    || attachment?.local_path
    || (attachment?.file_url ? attachment.file_url.replace(/^\//, '') : null)
    || (attachment?.url ? attachment.url.replace(/^\//, '') : null);

  if (!candidate) return null;

  const absolutePath = path.resolve(process.cwd(), candidate);
  if (!absolutePath.startsWith(uploadsRoot)) {
    return null;
  }

  return absolutePath;
}

export class MessageController {
  /**
   * Create or get a conversation between two users
   * POST /api/messages/conversations
   */
  static async createConversation(req, res) {
    try {
      const { project_id, recipient_id } = req.body;
      const sender_id = getRequestUserId(req);

      if (!sender_id) {
        return res.status(401).json({
          success: false,
          message: 'Unauthorized user'
        });
      }

      // Validate required fields
      if (!project_id || !recipient_id) {
        return res.status(400).json({
          success: false,
          message: 'Project ID and recipient ID are required'
        });
      }

      // Prevent users from creating conversations with themselves
      if (sender_id === recipient_id) {
        return res.status(400).json({
          success: false,
          message: 'Cannot create a conversation with yourself'
        });
      }

      // Paid membership gate: freelancers on free/no plan cannot initiate direct client chat.
      if (req?.user?.user_type === 'freelancer') {
        const subscription = await SubscriptionRepo.findCurrentByFreelancer(sender_id);
        const planType = String(subscription?.plan_type || '').toLowerCase();
        const hasPaidMembership = !!subscription && planType !== 'free';

        if (!hasPaidMembership) {
          return res.status(403).json({
            success: false,
            message: 'Direct client chat is available only for paid membership plans.'
          });
        }
      }

      // Ensure consistent participant ordering (lower UUID first)
      const participant_1 = sender_id < recipient_id ? sender_id : recipient_id;
      const participant_2 = sender_id < recipient_id ? recipient_id : sender_id;

      const conversation = await MessageRepo.createConversation({
        project_id,
        participant_1,
        participant_2
      });

      res.status(201).json({
        success: true,
        message: 'Conversation created successfully',
        data: conversation
      });
    } catch (error) {
      console.error('Error creating conversation:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to create conversation',
        error: error.message
      });
    }
  }

  /**
   * Get all conversations for the authenticated user
   * GET /api/messages/conversations
   */
  static async getConversations(req, res) {
    try {
      const user_id = getRequestUserId(req);

      if (!user_id) {
        return res.status(401).json({ success: false, message: 'Unauthorized user' });
      }

      const conversations = await MessageRepo.findConversationsByUser(user_id);

      res.status(200).json({
        success: true,
        message: 'Conversations retrieved successfully',
        data: conversations
      });
    } catch (error) {
      console.error('Error fetching conversations:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch conversations',
        error: error.message
      });
    }
  }

  /**
   * Get a specific conversation by ID
   * GET /api/messages/conversations/:conversation_id
   */
  static async getConversation(req, res) {
    try {
      const { conversation_id } = req.params;
      const user_id = getRequestUserId(req);

      if (!user_id) {
        return res.status(401).json({ success: false, message: 'Unauthorized user' });
      }

      const conversation = await MessageRepo.findConversationById(conversation_id);

      if (!conversation) {
        return res.status(404).json({
          success: false,
          message: 'Conversation not found'
        });
      }

      // Verify user is a participant in the conversation
      if (conversation.participant_1 !== user_id && conversation.participant_2 !== user_id) {
        return res.status(403).json({
          success: false,
          message: 'You do not have access to this conversation'
        });
      }

      res.status(200).json({
        success: true,
        message: 'Conversation retrieved successfully',
        data: conversation
      });
    } catch (error) {
      console.error('Error fetching conversation:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch conversation',
        error: error.message
      });
    }
  }

  /**
   * Send a message in a conversation
   * POST /api/messages/conversations/:conversation_id/messages
   */
  static async sendMessage(req, res) {
    try {
      const { conversation_id } = req.params;
      const { message_text, attachments } = req.body;
      const sender_id = getRequestUserId(req);

      if (!sender_id) {
        return res.status(401).json({ success: false, message: 'Unauthorized user' });
      }

      const normalizedText = typeof message_text === 'string' ? message_text.trim() : '';
      const normalizedAttachments = Array.isArray(attachments) ? attachments.filter(Boolean) : [];

      // At least one of text or attachment is required
      if (!normalizedText && normalizedAttachments.length === 0) {
        return res.status(400).json({
          success: false,
          message: 'Message text or attachment is required'
        });
      }

      // Check message length
      if (normalizedText.length > 5000) {
        return res.status(400).json({
          success: false,
          message: 'Message is too long (maximum 5000 characters)'
        });
      }

      // Verify conversation exists and user is a participant
      const conversation = await MessageRepo.findConversationById(conversation_id);

      if (!conversation) {
        return res.status(404).json({
          success: false,
          message: 'Conversation not found'
        });
      }

      if (conversation.participant_1 !== sender_id && conversation.participant_2 !== sender_id) {
        return res.status(403).json({
          success: false,
          message: 'You do not have access to this conversation'
        });
      }

      // Create the message (validation happens in repository)
      const message = await MessageRepo.createMessage({
        conversation_id,
        sender_id,
        message_text: normalizedText,
        attachments: normalizedAttachments
      });

      const responseMessage = mapMessageAttachments(message);

      // Emit real-time message to both participants via Socket.IO
      const participants = [conversation.participant_1, conversation.participant_2];
      emitNewMessage(conversation_id, responseMessage, participants);

      // Update conversation for both users
      const updatedConversation = await MessageRepo.findConversationById(conversation_id);
      participants.forEach(userId => {
        emitConversationUpdate(userId, updatedConversation);
      });

      res.status(201).json({
        success: true,
        message: 'Message sent successfully',
        data: responseMessage
      });
    } catch (error) {
      console.error('Error sending message:', error);
      
      // Check if it's a validation error
      if (error.message.includes('sensitive information') || error.message.includes('privacy')) {
        return res.status(400).json({
          success: false,
          message: error.message
        });
      }

      res.status(500).json({
        success: false,
        message: 'Failed to send message',
        error: error.message
      });
    }
  }

  /**
   * Get messages in a conversation
   * GET /api/messages/conversations/:conversation_id/messages
   */
  static async getMessages(req, res) {
    try {
      const { conversation_id } = req.params;
      const user_id = getRequestUserId(req);
      const limit = parseInt(req.query.limit) || 50;
      const offset = parseInt(req.query.offset) || 0;

      if (!user_id) {
        return res.status(401).json({ success: false, message: 'Unauthorized user' });
      }

      // Verify conversation exists and user is a participant
      const conversation = await MessageRepo.findConversationById(conversation_id);

      if (!conversation) {
        return res.status(404).json({
          success: false,
          message: 'Conversation not found'
        });
      }

      if (conversation.participant_1 !== user_id && conversation.participant_2 !== user_id) {
        return res.status(403).json({
          success: false,
          message: 'You do not have access to this conversation'
        });
      }

      const messages = await MessageRepo.findMessagesByConversation(
        conversation_id,
        limit,
        offset
      );

      const mappedMessages = messages.map((message) => mapMessageAttachments(message));

      res.status(200).json({
        success: true,
        message: 'Messages retrieved successfully',
        data: {
          messages: mappedMessages.reverse(), // Reverse to show oldest first
          limit,
          offset,
          total: mappedMessages.length
        }
      });
    } catch (error) {
      console.error('Error fetching messages:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch messages',
        error: error.message
      });
    }
  }

  /**
   * Mark conversation messages as read
   * PUT /api/messages/conversations/:conversation_id/read
   */
  static async markAsRead(req, res) {
    try {
      const { conversation_id } = req.params;
      const user_id = getRequestUserId(req);

      if (!user_id) {
        return res.status(401).json({ success: false, message: 'Unauthorized user' });
      }

      // Verify conversation exists and user is a participant
      const conversation = await MessageRepo.findConversationById(conversation_id);

      if (!conversation) {
        return res.status(404).json({
          success: false,
          message: 'Conversation not found'
        });
      }

      if (conversation.participant_1 !== user_id && conversation.participant_2 !== user_id) {
        return res.status(403).json({
          success: false,
          message: 'You do not have access to this conversation'
        });
      }

      await MessageRepo.markAsRead(conversation_id, user_id);

      res.status(200).json({
        success: true,
        message: 'Messages marked as read'
      });
    } catch (error) {
      console.error('Error marking messages as read:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to mark messages as read',
        error: error.message
      });
    }
  }

  /**
   * Get unread message count for the authenticated user
   * GET /api/messages/unread-count
   */
  static async getUnreadCount(req, res) {
    try {
      const user_id = getRequestUserId(req);

      if (!user_id) {
        return res.status(401).json({ success: false, message: 'Unauthorized user' });
      }

      const conversations = await MessageRepo.findConversationsByUser(user_id);
      
      const totalUnread = conversations.reduce((sum, conv) => {
        return sum + (conv.unread_count || 0);
      }, 0);

      res.status(200).json({
        success: true,
        message: 'Unread count retrieved successfully',
        data: {
          total_unread: totalUnread,
          conversations_with_unread: conversations.filter(c => c.unread_count > 0).length
        }
      });
    } catch (error) {
      console.error('Error fetching unread count:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch unread count',
        error: error.message
      });
    }
  }

  /**
   * Upload a single attachment file for a conversation.
   * POST /api/messages/conversations/:conversation_id/attachments
   */
  static async uploadAttachment(req, res) {
    try {
      const { conversation_id } = req.params;
      const user_id = getRequestUserId(req);

      if (!user_id) {
        return res.status(401).json({ success: false, message: 'Unauthorized user' });
      }

      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: 'No file uploaded'
        });
      }

      const conversation = await MessageRepo.findConversationById(conversation_id);

      if (!conversation) {
        return res.status(404).json({
          success: false,
          message: 'Conversation not found'
        });
      }

      if (conversation.participant_1 !== user_id && conversation.participant_2 !== user_id) {
        return res.status(403).json({
          success: false,
          message: 'You do not have access to this conversation'
        });
      }

      const normalizedPath = req.file.path.replace(/\\/g, '/');

      res.status(201).json({
        success: true,
        message: 'Attachment uploaded successfully',
        data: {
          file_url: `/${normalizedPath}`,
          storage_path: normalizedPath,
          file_name: req.file.originalname,
          mime_type: req.file.mimetype,
          file_size: req.file.size,
        }
      });
    } catch (error) {
      console.error('Error uploading message attachment:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to upload attachment',
        error: error.message
      });
    }
  }

  /**
   * Download an attachment from a message.
   * GET /api/messages/conversations/:conversation_id/messages/:message_id/attachments/:attachment_index/download
   */
  static async downloadAttachment(req, res) {
    try {
      const { conversation_id, message_id, attachment_index } = req.params;
      const user_id = getRequestUserId(req);

      if (!user_id) {
        return res.status(401).json({ success: false, message: 'Unauthorized user' });
      }

      const index = Number.parseInt(attachment_index, 10);
      if (Number.isNaN(index) || index < 0) {
        return res.status(400).json({
          success: false,
          message: 'Invalid attachment index'
        });
      }

      const conversation = await MessageRepo.findConversationById(conversation_id);

      if (!conversation) {
        return res.status(404).json({
          success: false,
          message: 'Conversation not found'
        });
      }

      if (conversation.participant_1 !== user_id && conversation.participant_2 !== user_id) {
        return res.status(403).json({
          success: false,
          message: 'You do not have access to this conversation'
        });
      }

      const message = await MessageRepo.findMessageByIdInConversation(message_id, conversation_id);
      if (!message) {
        return res.status(404).json({
          success: false,
          message: 'Message not found'
        });
      }

      const attachments = Array.isArray(message.attachments) ? message.attachments : [];
      const target = parseStoredAttachment(attachments[index]);

      if (!target) {
        return res.status(404).json({
          success: false,
          message: 'Attachment not found'
        });
      }

      const diskPath = resolveAttachmentDiskPath(target);
      if (!diskPath || !fs.existsSync(diskPath)) {
        return res.status(404).json({
          success: false,
          message: 'Attachment file is missing on server'
        });
      }

      return res.download(diskPath, getDisplayFileName(target));
    } catch (error) {
      console.error('Error downloading message attachment:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to download attachment',
        error: error.message
      });
    }
  }
}
