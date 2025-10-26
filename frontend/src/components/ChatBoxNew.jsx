import React, { useState, useEffect, useRef } from 'react';
import { FaPaperPlane, FaEllipsisV, FaPaperclip } from 'react-icons/fa';
import axios from 'axios';
import { useSocket } from '../context/SocketContext';

const ChatBox = ({ chat, user, fetchChats }) => {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [typing, setTyping] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [newMessage, setNewMessage] = useState('');
  
  const { socket } = useSocket();
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  // Scroll to bottom of messages
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (chat) {
      fetchMessages();
    }
  }, [chat]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (socket && user && chat) {
      // Join conversation
      socket.emit('join_conversation', { conversationId: chat._id });
      
      // Listen for new messages
      const handleNewMessage = (message) => {
        if (message.chat === chat._id) {
          setMessages(prevMessages => [...prevMessages, message]);
          fetchChats(); // Refresh chats to update latest message
        }
      };
      
      // Listen for typing indicators
      const handleTyping = (data) => {
        if (data.conversationId === chat._id && data.userId !== user._id) {
          setIsTyping(true);
          // Clear any existing timeout
          if (typingTimeoutRef.current) {
            clearTimeout(typingTimeoutRef.current);
          }
          // Set timeout to stop typing indicator
          typingTimeoutRef.current = setTimeout(() => {
            setIsTyping(false);
          }, 3000);
        }
      };
      
      // Listen for message read status
      const handleMessageRead = (data) => {
        if (data.conversationId === chat._id) {
          // Update message read status
          setMessages(prevMessages => 
            prevMessages.map(msg => {
              if (data.messageIds.includes(msg._id)) {
                const readBy = [...(msg.readBy || [])];
                if (!readBy.includes(data.userId)) {
                  readBy.push(data.userId);
                }
                return { ...msg, readBy };
              }
              return msg;
            })
          );
        }
      };
      
      // Listen for user online/offline status
      const handleUserOnline = (data) => {
        // You can handle user online status here if needed
      };
      
      const handleUserOffline = (data) => {
        // You can handle user offline status here if needed
      };
      
      socket.on('new_message', handleNewMessage);
      socket.on('typing', handleTyping);
      socket.on('message_read', handleMessageRead);
      socket.on('user_online', handleUserOnline);
      socket.on('user_offline', handleUserOffline);
      
      // Cleanup listeners
      return () => {
        socket.off('new_message', handleNewMessage);
        socket.off('typing', handleTyping);
        socket.off('message_read', handleMessageRead);
        socket.off('user_online', handleUserOnline);
        socket.off('user_offline', handleUserOffline);
        
        // Leave conversation when component unmounts
        socket.emit('leave_conversation', { conversationId: chat._id });
        
        // Clear typing timeout
        if (typingTimeoutRef.current) {
          clearTimeout(typingTimeoutRef.current);
        }
      };
    }
  }, [socket, chat, user, fetchChats]);

  const fetchMessages = async () => {
    try {
      setLoading(true);
      const config = {
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      };

      const { data } = await axios.get(`/api/conversations/${chat._id}/messages`, config);
      setMessages(data);
      setLoading(false);
      
      // Mark messages as read
      if (data.length > 0) {
        const unreadMessages = data.filter(msg => 
          msg.sender._id !== user._id && 
          (!msg.readBy || !msg.readBy.includes(user._id))
        );
        
        if (unreadMessages.length > 0) {
          const messageIds = unreadMessages.map(msg => msg._id);
          markAsRead(messageIds);
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to fetch messages');
      setLoading(false);
    }
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    try {
      const config = {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user.token}`,
        },
      };

      const { data } = await axios.post(
        `/api/conversations/${chat._id}/messages`,
        { content: newMessage },
        config
      );

      setMessages(prevMessages => [...prevMessages, data]);
      setNewMessage('');
      
      // Emit message to socket
      if (socket) {
        socket.emit('send_message', {
          ...data,
          conversationId: chat._id,
        });
      }
      
      fetchChats(); // Refresh chats to update latest message
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to send message');
    }
  };

  const handleTyping = () => {
    if (!typing && socket) {
      setTyping(true);
      socket.emit('typing', {
        conversationId: chat._id,
        userId: user._id,
        isTyping: true,
      });
    }
  };

  const markAsRead = (messageIds) => {
    if (socket) {
      socket.emit('message_read', {
        conversationId: chat._id,
        messageIds: messageIds,
        userId: user._id
      });
    }
  };

  const getSenderName = (message) => {
    return message.sender._id === user._id ? 'You' : message.sender.name;
  };

  // Group messages by date
  const groupMessagesByDate = (messages) => {
    const grouped = {};
    messages.forEach((message) => {
      const date = new Date(message.createdAt).toDateString();
      if (!grouped[date]) {
        grouped[date] = [];
      }
      grouped[date].push(message);
    });
    return grouped;
  };

  // Check if consecutive messages are from the same sender
  const isSameSender = (currentMessage, previousMessage) => {
    return currentMessage.sender._id === previousMessage.sender._id;
  };

  // Format date for display
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
    }
  };

  // Group messages for display
  const groupedMessages = groupMessagesByDate(messages);

  return (
    <div className="flex flex-col h-full">
      {/* Chat Header */}`
      <div className="p-4 border-b border-gray-200 flex items-center justify-between bg-whatsapp-dark text-white">
        <div className="flex items-center">
          <div className="w-10 h-10 rounded-full bg-whatsapp-teal flex items-center justify-center text-white font-bold">
            {chat.isGroupChat 
              ? chat.chatName?.charAt(0) 
              : chat.users.find(u => u._id !== user._id)?.name?.charAt(0)}
          </div>
          <div className="ml-3">
            <h3 className="font-medium text-white">
              {chat.isGroupChat 
                ? chat.chatName 
                : chat.users.find(u => u._id !== user._id)?.name}
            </h3>
            {isTyping && (
              <p className="text-xs text-whatsapp-green">typing...</p>
            )}
          </div>
        </div>
        <button className="text-white hover:text-whatsapp-green">
          <FaEllipsisV />
        </button>
      </div>
      
      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 bg-whatsapp-light">
        {loading ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-gray-500">Loading messages...</div>
          </div>
        ) : error ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-red-500">{error}</div>
          </div>
        ) : (
          <div className="space-y-2">
            {Object.keys(groupedMessages).map((date) => (
              <div key={date}>
                <div className="text-center my-4">
                  <span className="text-xs bg-gray-200 rounded-full px-3 py-1 text-gray-600">
                    {formatDate(date)}
                  </span>
                </div>
                {groupedMessages[date].map((message, index) => {
                  const previousMessage = groupedMessages[date][index - 1];
                  const showSenderName = chat.isGroupChat && 
                    message.sender._id !== user._id && 
                    (!previousMessage || !isSameSender(message, previousMessage));
                  
                  return (
                    <div
                      key={message._id}
                      className={`flex ${message.sender._id === user._id ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-xs md:max-w-md px-4 py-2 rounded-lg ${
                          message.sender._id === user._id
                            ? 'bg-whatsapp-teal text-white'
                            : 'bg-white border border-gray-200'
                        } ${showSenderName ? 'mt-2' : ''}`}
                      >
                        {showSenderName && (
                          <p className="text-xs font-medium mb-1 text-whatsapp-teal">
                            {getSenderName(message)}
                          </p>
                        )}
                        <p>{message.content}</p>
                        <div className="flex justify-end mt-1">
                          <span
                            className={`text-xs ${
                              message.sender._id === user._id ? 'text-whatsapp-green' : 'text-gray-500'
                            }`}
                          >
                            {new Date(message.createdAt).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                          {message.sender._id === user._id && (
                            <span className="text-whatsapp-green ml-1">
                              {message.readBy && message.readBy.length > 1 ? '✓✓' : '✓'}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>
      
      {/* Message Input */}
      <div className="p-4 border-t border-gray-200 bg-white">
        <form onSubmit={sendMessage} className="flex items-center">
          <button
            type="button"
            className="p-2 text-gray-500 hover:text-whatsapp-teal focus:outline-none"
          >
            <FaPaperclip />
          </button>
          
          <input
            type="text"
            value={newMessage}
            onChange={(e) => {
              setNewMessage(e.target.value);
              handleTyping();
            }}
            placeholder="Type a message"
            className="flex-1 mx-2 px-4 py-2 border-none focus:outline-none bg-gray-100 rounded-full"
          />
          
          <button
            type="submit"
            disabled={!newMessage.trim()}
            className="p-2 bg-whatsapp-teal text-white rounded-full hover:bg-whatsapp-dark focus:outline-none disabled:opacity-50"
          >
            <FaPaperPlane />
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChatBox;