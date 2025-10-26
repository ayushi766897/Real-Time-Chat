import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import Sidebar from '../components/Sidebar';
import ChatBox from '../components/ChatBoxNew';

const ChatPage = () => {
  const [user, setUser] = useState(null);
  const [chats, setChats] = useState([]);
  const [selectedChat, setSelectedChat] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const navigate = useNavigate();
  const { contactId } = useParams();

  useEffect(() => {
    const userInfo = localStorage.getItem('userInfo');
    if (!userInfo) {
      navigate('/login');
    } else {
      const parsedUser = JSON.parse(userInfo);
      setUser(parsedUser);
    }
  }, [navigate]);

  useEffect(() => {
    if (user) {
      fetchChats();
      // If contactId is provided, create or access chat with that contact
      if (contactId) {
        accessChatWithContact(contactId);
      }
    }
  }, [user, contactId]);

  const accessChatWithContact = async (contactId) => {
    try {
      const config = {
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      };

      const { data } = await axios.post('/api/conversations', { members: [contactId] }, config);
      setSelectedChat(data);
      fetchChats(); // Refresh chats list
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to access chat');
    }
  };

  const fetchChats = async () => {
    try {
      setLoading(true);
      const config = {
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      };

      const { data } = await axios.get('/api/conversations', config);
      setChats(data);
      setLoading(false);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to fetch chats');
      setLoading(false);
    }
  };

  const logoutHandler = () => {
    localStorage.removeItem('userInfo');
    navigate('/login');
  };

  return (
    <div className="flex h-screen">
      {/* Sidebar */}
      <Sidebar
        user={user}
        chats={chats}
        selectedChat={selectedChat}
        setSelectedChat={setSelectedChat}
        fetchChats={fetchChats}
        logoutHandler={logoutHandler}
      />
      
      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        {selectedChat ? (
          <ChatBox
            chat={selectedChat}
            user={user}
            fetchChats={fetchChats}
          />
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center bg-whatsapp-light">
            <div className="text-center mb-8">
              <div className="w-48 h-48 rounded-full bg-whatsapp-teal flex items-center justify-center mx-auto mb-6">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-24 w-24 text-white" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M18 10c0 3.866-3.582 7-8 7a8.841 8.841 0 01-4.083-.98L2 17l1.338-3.123C2.493 12.767 2 11.434 2 10c0-3.866 3.582-7 8-7s8 3.134 8 7zM7 9H5v2h2V9zm8 0h-2v2h2V9zM9 9h2v2H9V9z" clipRule="evenodd" />
                </svg>
              </div>
              <h2 className="text-3xl font-light text-whatsapp-dark mb-4">
                WhatsApp Web
              </h2>
              <p className="text-gray-600 max-w-md mx-auto mb-6">
                Send and receive messages without keeping your phone online.
                <br />
                Use WhatsApp on up to 4 linked devices and 1 phone at the same time.
              </p>
              <div className="w-16 h-1 bg-whatsapp-teal mx-auto rounded"></div>
            </div>
            <div className="absolute bottom-4 text-gray-500 text-sm">
              <p>© 2025 WhatsApp LLC</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatPage;