import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';

let io;
const userSocketMap = new Map(); // Map userId to socketId
const socketUserMap = new Map(); // Map socketId to userId

/**
 * Initialize Socket.IO server
 * @param {import('http').Server} httpServer 
 */
export function initializeSocketIO(httpServer) {
  io = new Server(httpServer, {
    cors: {
      origin: [
        process.env.FRONTEND_URL,
        "https://freelancepivot.com",
        "https://www.freelancepivot.com"
      ].filter(Boolean),
      methods: ["GET", "POST"],
      credentials: true
    }
  });

  // Authentication middleware
  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      
      if (!token) {
        return next(new Error('Authentication error: No token provided'));
      }

      // Verify JWT token
      const decoded = jwt.verify(token, process.env.ACCESS_SECRET_KEY);
      socket.userId = decoded.user_id || decoded.id;
      socket.userRole = decoded.role;
      
      next();
    } catch (error) {
      console.error('Socket authentication error:', error);
      next(new Error('Authentication error: Invalid token'));
    }
  });

  // Connection handler
  io.on('connection', (socket) => {
    const userId = socket.userId;
    console.log(`✅ User connected: ${userId} (socket: ${socket.id})`);

    // Store user-socket mapping
    userSocketMap.set(userId, socket.id);
    socketUserMap.set(socket.id, userId);

    // Join user's personal room
    socket.join(`user:${userId}`);

    // Emit online status to user
    socket.emit('connection:success', {
      userId,
      socketId: socket.id,
      message: 'Connected to messaging server'
    });

    // Handle joining conversation rooms
    socket.on('conversation:join', (conversationId) => {
      socket.join(`conversation:${conversationId}`);
      console.log(`User ${userId} joined conversation ${conversationId}`);
    });

    // Handle leaving conversation rooms
    socket.on('conversation:leave', (conversationId) => {
      socket.leave(`conversation:${conversationId}`);
      console.log(`User ${userId} left conversation ${conversationId}`);
    });

    // Handle typing indicators
    socket.on('typing:start', ({ conversationId, recipientId }) => {
      io.to(`user:${recipientId}`).emit('user:typing', {
        conversationId,
        userId,
        isTyping: true
      });
    });

    socket.on('typing:stop', ({ conversationId, recipientId }) => {
      io.to(`user:${recipientId}`).emit('user:typing', {
        conversationId,
        userId,
        isTyping: false
      });
    });

    // Handle disconnect
    socket.on('disconnect', () => {
      console.log(`❌ User disconnected: ${userId} (socket: ${socket.id})`);
      userSocketMap.delete(userId);
      socketUserMap.delete(socket.id);
    });

    // Handle errors
    socket.on('error', (error) => {
      console.error(`Socket error for user ${userId}:`, error);
    });
  });

  console.log('🚀 Socket.IO server initialized');
  return io;
}

/**
 * Get Socket.IO instance
 */
export function getIO() {
  if (!io) {
    throw new Error('Socket.IO not initialized');
  }
  return io;
}

/**
 * Emit new message to conversation participants
 */
export function emitNewMessage(conversationId, message, participants) {
  if (!io) return;

  // Emit to all participants in the conversation
  participants.forEach(userId => {
    io.to(`user:${userId}`).emit('message:new', {
      conversationId,
      message
    });
  });

  console.log(`📨 New message emitted to conversation ${conversationId}`);
}

/**
 * Emit message read status update
 */
export function emitMessageRead(conversationId, readerId, messageIds) {
  if (!io) return;

  io.to(`conversation:${conversationId}`).emit('message:read', {
    conversationId,
    readerId,
    messageIds,
    readAt: new Date().toISOString()
  });

  console.log(`✓ Read receipt emitted for conversation ${conversationId}`);
}

/**
 * Emit conversation update (last message, unread count, etc.)
 */
export function emitConversationUpdate(userId, conversation) {
  if (!io) return;

  io.to(`user:${userId}`).emit('conversation:update', conversation);
  console.log(`🔄 Conversation update emitted to user ${userId}`);
}

/**
 * Emit in-app notification to a specific user
 */
export function emitUserNotification(userId, notification) {
  if (!io || !userId || !notification) return;

  io.to(`user:${userId}`).emit('notification:new', notification);
  console.log(`🔔 Notification emitted to user ${userId}`);
}

/**
 * Check if user is online
 */
export function isUserOnline(userId) {
  return userSocketMap.has(userId);
}

/**
 * Get online users count
 */
export function getOnlineUsersCount() {
  return userSocketMap.size;
}
