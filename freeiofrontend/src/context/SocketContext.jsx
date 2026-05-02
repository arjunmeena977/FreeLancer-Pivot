import { createContext, useContext, useEffect, useState } from 'react';
import socketService from '@/services/socketService';

const SocketContext = createContext(null);

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within SocketProvider');
  }
  return context;
};

export const SocketProvider = ({ children }) => {
  const [connected, setConnected] = useState(false);
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    // Check if user is authenticated
    const token = localStorage.getItem('token');
    const userId = localStorage.getItem('user_id');

    if (token && userId) {
      // Connect to Socket.IO server
      const socketInstance = socketService.connect();
      setSocket(socketInstance);

      // Update connection status
      const checkConnection = setInterval(() => {
        setConnected(socketService.isConnected());
      }, 1000);

      return () => {
        clearInterval(checkConnection);
        // Don't disconnect on unmount, keep connection alive
      };
    }
  }, []);

  const value = {
    socket,
    connected,
    socketService,
    // Expose common methods
    joinConversation: (conversationId) => socketService.joinConversation(conversationId),
    leaveConversation: (conversationId) => socketService.leaveConversation(conversationId),
    onNewMessage: (callback) => socketService.onNewMessage(callback),
    onConversationUpdate: (callback) => socketService.onConversationUpdate(callback),
    onUserTyping: (callback) => socketService.onUserTyping(callback),
    startTyping: (conversationId, recipientId) => socketService.startTyping(conversationId, recipientId),
    stopTyping: (conversationId, recipientId) => socketService.stopTyping(conversationId, recipientId),
  };

  return (
    <SocketContext.Provider value={value}>
      {children}
    </SocketContext.Provider>
  );
};
