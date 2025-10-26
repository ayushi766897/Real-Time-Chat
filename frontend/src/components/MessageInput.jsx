import React, { useState } from 'react';
import { FaPaperPlane, FaPaperclip, FaSmile } from 'react-icons/fa';

const MessageInput = ({ onSend, onTyping }) => {
  const [message, setMessage] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (message.trim()) {
      onSend(message);
      setMessage('');
    }
  };

  const handleInputChange = (e) => {
    setMessage(e.target.value);
    onTyping();
  };

  return (
    <form onSubmit={handleSubmit} className="flex items-center bg-white p-2 rounded-lg">
      <button
        type="button"
        className="p-2 text-gray-500 hover:text-whatsapp-teal focus:outline-none"
      >
        <FaPlus className="text-xl" />
      </button>
      
      <button
        type="button"
        className="p-2 text-gray-500 hover:text-whatsapp-teal focus:outline-none"
      >
        <FaPaperclip />
      </button>
      
      <input
        type="text"
        value={message}
        onChange={handleInputChange}
        placeholder="Type a message"
        className="flex-1 mx-2 px-4 py-2 border-none focus:outline-none bg-gray-100 rounded-full"
      />
      
      {message.trim() ? (
        <button
          type="submit"
          className="p-2 bg-whatsapp-teal text-white rounded-full hover:bg-whatsapp-dark focus:outline-none"
        >
          <FaPaperPlane />
        </button>
      ) : (
        <div className="flex">
          <button
            type="button"
            className="p-2 text-gray-500 hover:text-whatsapp-teal focus:outline-none"
          >
            <FaSmile />
          </button>
          <button
            type="button"
            className="p-2 text-gray-500 hover:text-whatsapp-teal focus:outline-none"
          >
            <FaPaperPlane />
          </button>
        </div>
      )}
    </form>
  );
};

export default MessageInput;