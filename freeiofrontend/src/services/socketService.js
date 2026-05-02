import { io } from 'socket.io-client';

class SocketService {
  constructor() {
    this.socket = null;
    this.connected = false;
    this.listeners = new Map();
  }

  /**
   * Initialize and connect to Socket.IO server
   */
  connect() {
    if (this.socket?.connected) {
      console.log('Socket already connected');
      return this.socket;
    }

    const token = localStorage.getItem('token') || localStorage.getItem('access_token');
    if (!token) {
      console.error('No authentication token found');
      return null;
    }

    const serverUrl = import.meta.env.VITE_API_BASE_URL?.replace('/api', '') || import.meta.env.VITE_API_URL?.replace('/api', '');
    
    if (!serverUrl) {
      console.error('VITE_API_BASE_URL is not configured');
      return null;
    }

    this.socket = io(serverUrl, {
      auth: {
        token
      },
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      reconnectionAttempts: 5,
      transports: ['websocket', 'polling']
    });

    this.setupEventListeners();
    return this.socket;
  }

  /**
   * Setup default event listeners
   */
  setupEventListeners() {
    if (!this.socket) return;

    this.socket.on('connect', () => {
      this.connected = true;
      console.log('✅ Connected to messaging server:', this.socket.id);
    });

    this.socket.on('connection:success', (data) => {
      console.log('🎉 Connection confirmed:', data);
    });

    this.socket.on('disconnect', (reason) => {
      this.connected = false;
      console.log('❌ Disconnected from server:', reason);
      
      if (reason === 'io server disconnect') {
        // Server forcefully disconnected, reconnect manually
        this.socket.connect();
      }
    });

    this.socket.on('connect_error', (error) => {
      console.error('Connection error:', error.message);
      this.connected = false;
    });

    this.socket.on('error', (error) => {
      console.error('Socket error:', error);
    });
  }

  /**
   * Disconnect from server
   */
  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.connected = false;
      this.listeners.clear();
      console.log('Disconnected from messaging server');
    }
  }

  /**
   * Join a conversation room
   */
  joinConversation(conversationId) {
    if (this.socket?.connected) {
      this.socket.emit('conversation:join', conversationId);
      console.log(`Joined conversation: ${conversationId}`);
    }
  }

  /**
   * Leave a conversation room
   */
  leaveConversation(conversationId) {
    if (this.socket?.connected) {
      this.socket.emit('conversation:leave', conversationId);
      console.log(`Left conversation: ${conversationId}`);
    }
  }

  /**
   * Listen for new messages
   */
  onNewMessage(callback) {
    if (!this.socket) return;
    
    this.socket.on('message:new', callback);
    this.listeners.set('message:new', callback);
  }

  /**
   * Listen for conversation updates
   */
  onConversationUpdate(callback) {
    if (!this.socket) return;
    
    this.socket.on('conversation:update', callback);
    this.listeners.set('conversation:update', callback);
  }

  /**
   * Listen for typing indicators
   */
  onUserTyping(callback) {
    if (!this.socket) return;
    
    this.socket.on('user:typing', callback);
    this.listeners.set('user:typing', callback);
  }

  /**
   * Listen for in-app notifications
   */
  onNotification(callback) {
    if (!this.socket) return;

    this.socket.on('notification:new', callback);
    this.listeners.set('notification:new', callback);
  }

  /**
   * Emit typing start event
   */
  startTyping(conversationId, recipientId) {
    if (this.socket?.connected) {
      this.socket.emit('typing:start', { conversationId, recipientId });
    }
  }

  /**
   * Emit typing stop event
   */
  stopTyping(conversationId, recipientId) {
    if (this.socket?.connected) {
      this.socket.emit('typing:stop', { conversationId, recipientId });
    }
  }

  /**
   * Remove specific event listener
   */
  off(eventName) {
    if (this.socket && this.listeners.has(eventName)) {
      const callback = this.listeners.get(eventName);
      this.socket.off(eventName, callback);
      this.listeners.delete(eventName);
    }
  }

  /**
   * Remove all listeners for an event
   */
  removeAllListeners(eventName) {
    if (this.socket) {
      this.socket.removeAllListeners(eventName);
      if (eventName) {
        this.listeners.delete(eventName);
      } else {
        this.listeners.clear();
      }
    }
  }

  /**
   * Check if socket is connected
   */
  isConnected() {
    return this.connected && this.socket?.connected;
  }

  /**
   * Get socket instance
   */
  getSocket() {
    return this.socket;
  }
}

// Export singleton instance
const socketService = new SocketService();
export default socketService;
