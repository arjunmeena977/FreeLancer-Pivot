import express from 'express';
import { MessageController } from '../controllers/message.controller.js';
import { authenticateToken } from '../middlewares/auth.middleware.js';
import { messageAttachmentUpload } from '../config/multer.config.js';

const router = express.Router();

// All message routes require authentication
router.use(authenticateToken);

// Conversation routes
router.post('/conversations', MessageController.createConversation);
router.get('/conversations', MessageController.getConversations);
router.get('/conversations/:conversation_id', MessageController.getConversation);

// Message routes
router.post('/conversations/:conversation_id/messages', MessageController.sendMessage);
router.post('/conversations/:conversation_id/attachments', messageAttachmentUpload.single('attachment'), MessageController.uploadAttachment);
router.get('/conversations/:conversation_id/messages', MessageController.getMessages);
router.get('/conversations/:conversation_id/messages/:message_id/attachments/:attachment_index/download', MessageController.downloadAttachment);
router.put('/conversations/:conversation_id/read', MessageController.markAsRead);

// Utility routes
router.get('/unread-count', MessageController.getUnreadCount);

export default router;
