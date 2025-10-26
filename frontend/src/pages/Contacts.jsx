import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { FaSearch, FaUserPlus, FaEllipsisV, FaQrcode, FaUserFriends, FaStar, FaBroadcastTower, FaLock, FaPhone, FaVideo, FaInfoCircle } from 'react-icons/fa';

const Contacts = () => {
  const [user, setUser] = useState(null);
  const [contacts, setContacts] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [showSearch, setShowSearch] = useState(false);
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const navigate = useNavigate();

  useEffect(() => {
    const userInfo = localStorage.getItem('userInfo');
    if (!userInfo) {
      navigate('/login');
    } else {
      const parsedUser = JSON.parse(userInfo);
      setUser(parsedUser);
      setStatus(parsedUser.status || 'Hey there! I am using WhatsApp');
      fetchContacts();
    }
  }, [navigate]);

  const fetchContacts = async () => {
    try {
      setLoading(true);
      const config = {
        headers: {
          Authorization: `Bearer ${user?.token || JSON.parse(localStorage.getItem('userInfo')).token}`,
        },
      };

      const { data } = await axios.get('/api/contacts', config);
      setContacts(data);
      setLoading(false);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to fetch contacts');
      setLoading(false);
    }
  };

  const handleSearch = async (query) => {
    if (!query.trim()) {
      setSearchResults([]);
      return;
    }

    try {
      const config = {
        headers: {
          Authorization: `Bearer ${user?.token || JSON.parse(localStorage.getItem('userInfo')).token}`,
        },
      };

      const { data } = await axios.get(`/api/contacts/search?query=${query}`, config);
      setSearchResults(data);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to search contacts');
    }
  };

  const handleAddContact = async (contactId) => {
    try {
      const config = {
        headers: {
          Authorization: `Bearer ${user?.token || JSON.parse(localStorage.getItem('userInfo')).token}`,
        },
      };

      await axios.post('/api/contacts', { contactId }, config);
      fetchContacts(); // Refresh contacts
      setSearchResults([]); // Clear search results
      setSearchQuery(''); // Clear search query
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to add contact');
    }
  };

  const handleUpdateStatus = async () => {
    try {
      const config = {
        headers: {
          Authorization: `Bearer ${user?.token || JSON.parse(localStorage.getItem('userInfo')).token}`,
        },
      };

      await axios.put('/api/contacts/status', { status }, config);
      // Update user in localStorage
      const userInfo = JSON.parse(localStorage.getItem('userInfo'));
      userInfo.status = status;
      localStorage.setItem('userInfo', JSON.stringify(userInfo));
      
      // Also update the user state
      setUser({ ...user, status });
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to update status');
    }
  };

  const logoutHandler = () => {
    localStorage.removeItem('userInfo');
    navigate('/login');
  };

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <div className="w-1/3 bg-white border-r border-gray-200 flex flex-col">
        {/* Header */}
        <div className="p-4 bg-whatsapp-dark text-white">
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-semibold">WhatsApp</h1>
            <div className="flex space-x-4">
              <button className="focus:outline-none">
                <FaQrcode className="text-white" />
              </button>
              <button className="focus:outline-none">
                <FaEllipsisV className="text-white" />
              </button>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-200">
          <button className="flex-1 py-4 text-center font-medium text-whatsapp-teal border-b-2 border-whatsapp-teal">
            Chats
          </button>
          <button 
            className="flex-1 py-4 text-center font-medium text-gray-500 hover:text-gray-700"
            onClick={() => navigate('/')}
          >
            Status
          </button>
          <button className="flex-1 py-4 text-center font-medium text-gray-500 hover:text-gray-700">
            Calls
          </button>
        </div>

        {/* Search */}
        <div className="p-2 bg-gray-100">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <FaSearch className="text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Search or start new chat"
              className="w-full pl-10 pr-4 py-2 bg-white rounded-lg focus:outline-none focus:ring-1 focus:ring-whatsapp-teal"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                handleSearch(e.target.value);
              }}
              onFocus={() => setShowSearch(true)}
              onBlur={() => setTimeout(() => setShowSearch(false), 200)}
            />
          </div>
        </div>

        {/* New Chat Button */}
        <div className="p-2">
          <button className="w-full flex items-center p-3 text-whatsapp-teal hover:bg-gray-100 rounded-lg">
            <FaUserPlus className="mr-3" />
            <span>New Group</span>
          </button>
          <button className="w-full flex items-center p-3 text-whatsapp-teal hover:bg-gray-100 rounded-lg">
            <FaUserFriends className="mr-3" />
            <span>New Contact</span>
          </button>
        </div>

        {/* Contacts List */}
        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-gray-500">Loading contacts...</div>
            </div>
          ) : error ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-red-500">{error}</div>
            </div>
          ) : (
            <div>
              {contacts.map((contact) => (
                <div
                  key={contact._id}
                  className="flex items-center p-3 hover:bg-gray-100 cursor-pointer border-b border-gray-100"
                  onClick={() => navigate(`/chat/${contact._id}`)}
                >
                  <div className="relative">
                    <div className="w-12 h-12 rounded-full bg-gray-300 flex items-center justify-center text-white font-bold">
                      {contact.name?.charAt(0)}
                    </div>
                    {contact.isOnline && (
                      <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
                    )}
                  </div>
                  <div className="ml-3 flex-1 min-w-0">
                    <div className="flex justify-between">
                      <h3 className="font-medium text-gray-900 truncate">
                        {contact.name}
                      </h3>
                      <span className="text-xs text-gray-500">
                        {contact.lastSeen ? new Date(contact.lastSeen).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                      </span>
                    </div>
                    <p className="text-sm text-gray-500 truncate">
                      {contact.status || 'No status'}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Chat Header */}
        <div className="p-4 bg-whatsapp-dark text-white flex items-center justify-between">
          <div className="flex items-center">
            <div className="w-10 h-10 rounded-full bg-whatsapp-teal flex items-center justify-center text-white font-bold">
              {user?.name?.charAt(0)}
            </div>
            <div className="ml-3">
              <h3 className="font-medium text-white">{user?.name}</h3>
              <p className="text-xs text-whatsapp-green">
                {user?.isOnline ? 'online' : `last seen ${user?.lastSeen ? new Date(user.lastSeen).toLocaleString() : 'recently'}`}
              </p>
            </div>
          </div>
          <div className="flex space-x-4">
            <button className="focus:outline-none">
              <FaSearch className="text-white" />
            </button>
            <button className="focus:outline-none">
              <FaEllipsisV className="text-white" />
            </button>
          </div>
        </div>

        {/* Chat Area */}
        <div className="flex-1 flex flex-col items-center justify-center bg-whatsapp-light">
          <div className="text-center mb-8">
            <div className="w-64 h-64 rounded-full bg-whatsapp-teal flex items-center justify-center mx-auto mb-6">
              <div className="w-48 h-48 rounded-full bg-whatsapp-dark flex items-center justify-center">
                <div className="w-32 h-32 rounded-full bg-whatsapp-teal flex items-center justify-center">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-white" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M18 10c0 3.866-3.582 7-8 7a8.841 8.841 0 01-4.083-.98L2 17l1.338-3.123C2.493 12.767 2 11.434 2 10c0-3.866 3.582-7 8-7s8 3.134 8 7zM7 9H5v2h2V9zm8 0h-2v2h2V9zM9 9h2v2H9V9z" clipRule="evenodd" />
                  </svg>
                </div>
              </div>
            </div>
            <h2 className="text-3xl font-light text-whatsapp-dark mb-2">
              WhatsApp Web
            </h2>
            <p className="text-gray-600 max-w-md mx-auto mb-6">
              Send and receive messages without keeping your phone online.
              <br />
              Use WhatsApp on up to 4 linked devices and 1 phone at the same time.
            </p>
            <div className="w-16 h-1 bg-whatsapp-teal mx-auto rounded"></div>
          </div>

          {/* Status Update */}
          <div className="w-full max-w-md">
            <div className="bg-white rounded-lg shadow p-4">
              <h3 className="font-medium text-gray-900 mb-2">My Status</h3>
              <div className="flex items-center">
                <input
                  type="text"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-l-lg focus:outline-none focus:ring-1 focus:ring-whatsapp-teal"
                  placeholder="Update your status"
                />
                <button
                  onClick={handleUpdateStatus}
                  className="bg-whatsapp-teal text-white px-4 py-2 rounded-r-lg hover:bg-whatsapp-dark focus:outline-none"
                >
                  Update
                </button>
              </div>
            </div>
          </div>

          <div className="absolute bottom-4 text-gray-500 text-sm">
            <p>© 2025 WhatsApp LLC</p>
          </div>
        </div>
      </div>

      {/* Search Results Dropdown */}
      {showSearch && searchResults.length > 0 && (
        <div className="absolute top-32 left-4 w-1/3 bg-white rounded-lg shadow-lg z-10 max-h-96 overflow-y-auto">
          {searchResults.map((result) => (
            <div
              key={result._id}
              className="flex items-center p-3 hover:bg-gray-100 cursor-pointer border-b border-gray-100"
              onClick={() => handleAddContact(result._id)}
            >
              <div className="w-12 h-12 rounded-full bg-gray-300 flex items-center justify-center text-white font-bold">
                {result.name?.charAt(0)}
              </div>
              <div className="ml-3 flex-1 min-w-0">
                <h3 className="font-medium text-gray-900 truncate">
                  {result.name}
                </h3>
                <p className="text-sm text-gray-500 truncate">
                  {result.phoneNumber}
                </p>
              </div>
              <button className="text-whatsapp-teal hover:text-whatsapp-dark">
                <FaUserPlus />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Contacts;