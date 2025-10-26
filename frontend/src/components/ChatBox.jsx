import React, { useState, useEffect, useRef } from 'react';
import { FaPaperPlane, FaEllipsisV } from 'react-icons/fa';
import MessageInput from './MessageInput';
import { useSocket } from '../context/SocketContext';
import axios from 'axios';

const ChatBox = ({ chat, user, fetchChats }) => {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [typing, setTyping] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  
  const socket = useSocket();
  const messagesEndRef = useRef(null);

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
    if (socket && user) {
      socket.emit('join-room', { room: chat._id, userId: user._id });
      
      socket.on('receive-message', (message) => {
        if (message.chat._id === chat._id) {
          setMessages(prevMessages => [...prevMessages, message]);
          fetchChats(); // Refresh chats to update latest message
        }
      });
      
      socket.on('user-typing', (data) => {
        if (data.chatId === chat._id && data.userId !== user._id) {
          setIsTyping(true);
        }
      });
      
      socket.on('user-stop-typing', (data) => {
        if (data.chatId === chat._id && data.userId !== user._id) {
          setIsTyping(false);
        }
      });
    }
    
    return () => {
      if (socket) {
        socket.off('receive-message');
        socket.off('user-typing');
        socket.off('user-stop-typing');
      }
    };
  }, [socket, chat, user, fetchChats]);

  const fetchMessages = async () => {
    try {
      setLoading(true);
      const config = {
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      };

      const { data } = await axios.get(`/api/chats/${chat._id}/messages`, config);
      setMessages(data);
      setLoading(false);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to fetch messages');
      setLoading(false);
    }
  };

  const sendMessage = async (content) => {
    if (!content.trim()) return;

    try {
      const config = {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user.token}`,
        },
      };

      const { data } = await axios.post(
        `/api/chats/${chat._id}/messages`,
        { content },
        config
      );

      setMessages(prevMessages => [...prevMessages, data]);
      
      // Emit message to socket
      socket.emit('send-message', {
        ...data,
        chatId: chat._id,
      });
      
      fetchChats(); // Refresh chats to update latest message
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to send message');
    }
  };

  const handleTyping = () => {
    if (!typing) {
      setTyping(true);
      socket.emit('typing', {
        chatId: chat._id,
        userId: user._id,
      });
      
      // Set timeout to stop typing indicator
      setTimeout(() => {
        setTyping(false);
        socket.emit('stop-typing', {
          chatId: chat._id,
          userId: user._id,
        });
      }, 3000);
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
      {/* Chat Header */}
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
                            <span className="text-whatsapp-green ml-1">✓✓</span>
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
      <div className="p-4 border-t border-gray-200">
        <MessageInput
          onSend={sendMessage}
          onTyping={handleTyping}
        />
      </div>
    </div>
  );
};

export default ChatBox;