import React, { createContext, useContext, useEffect, useState } from 'react';
import io from 'socket.io-client';

const SocketContext = createContext();

export const useSocket = () => {
  return useContext(SocketContext);
};

const SocketContextProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const userInfo = localStorage.getItem('userInfo');
    if (userInfo) {
      const parsedUser = JSON.parse(userInfo);
      setUser(parsedUser);
      
      // In production, this should be your deployed backend URL
      const newSocket = io(
        process.env.NODE_ENV === 'production' 
          ? import.meta.env.VITE_BACKEND_URL 
          : 'http://localhost:5000',
        {
          auth: {
            token: parsedUser.token
          },
          transports: ['websocket', 'polling'] // Add transports for better compatibility
        }
      );
      
      setSocket(newSocket);
      
      // Handle connection events
      newSocket.on('connect', () => {
        console.log('Socket connected:', newSocket.id);
      });
      
      newSocket.on('connect_error', (error) => {
        console.error('Socket connection error:', error);
      });
      
      newSocket.on('disconnect', (reason) => {
        console.log('Socket disconnected:', reason);
      });
    }
    
    // Cleanup function
    return () => {
      if (socket) {
        socket.disconnect();
      }
    };
  }, []);

  const disconnectSocket = () => {
    if (socket) {
      socket.disconnect();
      setSocket(null);
    }
  };

  return (
    <SocketContext.Provider value={{ socket, user, disconnectSocket }}>
      {children}
    </SocketContext.Provider>
  );
};

export default SocketContextProvider;