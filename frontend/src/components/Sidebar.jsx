import React, { useState } from 'react';
import { FaSearch, FaPlus, FaEllipsisV } from 'react-icons/fa';

const Sidebar = ({
  user,
  chats,
  selectedChat,
  setSelectedChat,
  fetchChats,
  logoutHandler,
}) => {
  const [search, setSearch] = useState('');

  const getSender = (chat) => {
    if (chat.isGroupChat) {
      return chat.chatName;
    }
    
    // Return the other user in the chat
    return chat.users.find(u => u._id !== user._id)?.name || 'Unknown';
  };

  const getLatestMessage = (chat) => {
    if (!chat.latestMessage) return '';
    
    const message = chat.latestMessage;
    const sender = message.sender._id === user._id ? 'You' : message.sender.name;
    return `${sender}: ${message.content}`;
  };

  // Check if user is online (for non-group chats)
  const isUserOnline = (chat) => {
    if (chat.isGroupChat) return false;
    
    const otherUser = chat.users.find(u => u._id !== user._id);
    return otherUser?.isOnline || false;
  };

  // Get user avatar or initials
  const getUserAvatar = (chat) => {
    if (chat.isGroupChat) {
      return chat.chatName?.charAt(0) || 'G';
    }
    
    const otherUser = chat.users.find(u => u._id !== user._id);
    return otherUser?.name?.charAt(0) || 'U';
  };

  // Get user name
  const getUserName = (chat) => {
    if (chat.isGroupChat) {
      return chat.chatName;
    }
    
    const otherUser = chat.users.find(u => u._id !== user._id);
    return otherUser?.name || 'Unknown';
  };


  return (
    <div className="w-80 bg-white border-r border-gray-200 flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-gray-200 bg-whatsapp-dark">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-white">Chats</h2>
          <div className="flex space-x-3">
            <button className="text-white hover:text-whatsapp-green">
              <FaPlus />
            </button>
            <button className="text-white hover:text-whatsapp-green">
              <FaEllipsisV />
            </button>
          </div>
        </div>
        
        {/* Search */}
        <div className="mt-4 relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <FaSearch className="text-gray-400" />
          </div>
          <input
            type="text"
            placeholder="Search chats..."
            className="w-full pl-10 pr-4 py-2 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-whatsapp-green"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>
      
      {/* User Info */}
      <div className="p-4 border-b border-gray-200 flex items-center justify-between bg-whatsapp-teal">
        <div className="flex items-center">
          <div className="w-10 h-10 rounded-full bg-whatsapp-dark flex items-center justify-center text-white font-bold">
            {user?.name?.charAt(0)}
          </div>
          <div className="ml-3">
            <p className="font-medium text-white">{user?.name}</p>
            <p className="text-xs text-whatsapp-green">Online</p>
          </div>
        </div>
        <button
          onClick={logoutHandler}
          className="text-sm text-white hover:text-whatsapp-green"
        >
          Logout
        </button>
      </div>
      
      {/* Chats List */}
      <div className="flex-1 overflow-y-auto">
        {chats.map((chat) => (
          <div
            key={chat._id}
            className={`p-4 border-b border-gray-100 cursor-pointer hover:bg-gray-50 ${
              selectedChat?._id === chat._id ? 'bg-whatsapp-light' : ''
            }`}
            onClick={() => setSelectedChat(chat)}
          >
            <div className="flex items-center">
              <div className="relative">
                <div className="w-12 h-12 rounded-full bg-gray-300 flex items-center justify-center text-white font-bold">
                  {getUserAvatar(chat)}
                </div>
                {/* Online status indicator for non-group chats */}
                {!chat.isGroupChat && isUserOnline(chat) && (
                  <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
                )}
              </div>
              <div className="ml-3 flex-1 min-w-0">
                <div className="flex justify-between">
                  <h3 className="font-medium text-gray-900 truncate">
                    {getUserName(chat)}
                  </h3>
                  <span className="text-xs text-gray-500">
                    {chat.updatedAt ? new Date(chat.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                  </span>
                </div>
                <p className="text-sm text-gray-500 truncate">
                  {getLatestMessage(chat)}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Sidebar;