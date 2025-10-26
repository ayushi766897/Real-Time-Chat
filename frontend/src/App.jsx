import React from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Login from './pages/Login'
import Signup from './pages/Signup'
import ChatPage from './pages/ChatPage'
import Contacts from './pages/Contacts'
import SocketContextProvider from './context/SocketContext'

import './App.css'

function App() {
  return (
    <Router>
      <SocketContextProvider>
        <div className="App">
          <Routes>
            <Route path="/" element={<Contacts />} />
            <Route path="/chat" element={<ChatPage />} />
            <Route path="/chat/:contactId" element={<ChatPage />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
          </Routes>
        </div>
      </SocketContextProvider>
    </Router>
  )
}

export default App