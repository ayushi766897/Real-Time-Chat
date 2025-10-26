const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./config/db');
const { Server } = require('socket.io');
const http = require('http');
const path = require('path');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

// Load env vars
dotenv.config();

// Connect to database
connectDB();

const app = express();

// Security middleware
app.use(helmet());

// Rate limiting
const limiter = rateLimit({
  windowMs: 2 * 60 * 1000, // 2 minutes
  max: 5, // limit each IP to 5 requests per windowMs
  message: 'Too many messages from this IP, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});

// Apply rate limiting to message sending
app.use('/api/conversations/:id/messages', limiter);

// Middleware
app.use(cors());
app.use(express.json());

// Serve static files
app.use('/uploads', express.static('uploads'));

// Routes
app.get('/', (req, res) => {
  res.send('API is running...');
});

app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/conversations', require('./routes/conversationRoutes'));
app.use('/api/messages', require('./routes/messageRoutes'));
app.use('/api/uploads', require('./routes/uploadRoutes'));
app.use('/api/contacts', require('./routes/contactRoutes'));


// Serve frontend in production
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../frontend/dist')));
  
  app.get('*', (req, res) => {
    res.sendFile(path.resolve(__dirname, '../frontend', 'dist', 'index.html'));
  });
}

// Error middleware
app.use((err, req, res, next) => {
  const statusCode = res.statusCode || 500;
  const message = err.message || 'Internal Server Error';
  
  res.status(statusCode).json({
    success: false,
    message,
    stack: process.env.NODE_ENV === 'production' ? null : err.stack,
  });
});

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

// Socket.io setup
const io = new Server(server, {
  cors: {
    origin: process.env.NODE_ENV === 'production' 
      ? process.env.CLIENT_URL 
      : 'http://localhost:3000',
    credentials: true,
  },
  // Authentication middleware
  allowRequest: async (req, callback) => {
    const { token } = req._query;
    if (!token) {
      return callback('Token required', false);
    }
    
    const { verifyToken } = require('./middleware/authMiddleware');
    const decoded = verifyToken(token);
    
    if (!decoded) {
      return callback('Invalid token', false);
    }
    
    req.user = await require('./models/User').findById(decoded.id).select('-password');
    if (!req.user) {
      return callback('User not found', false);
    }
    
    callback(null, true);
  }
});

// Store connected users
const connectedUsers = new Map();

// Socket.io connection
io.on('connection', async (socket) => {
  // Get user from socket request
  const user = socket.request.user;
  
  console.log('User connected:', user._id);
  
  // Update user status to online
  try {
    const User = require('./models/User');
    await User.findByIdAndUpdate(user._id, { 
      isOnline: true, 
      lastSeen: Date.now() 
    });
    
    // Store user connection
    connectedUsers.set(user._id.toString(), socket.id);
    
    // Broadcast user online status
    socket.broadcast.emit('user_online', { userId: user._id });
  } catch (error) {
    console.error('Error updating user status:', error);
  }

  // Join a chat room
  socket.on('join_conversation', (data) => {
    socket.join(data.conversationId);
    console.log(`User ${user._id} joined conversation ${data.conversationId}`);
  });

  // Leave a chat room
  socket.on('leave_conversation', (data) => {
    socket.leave(data.conversationId);
    console.log(`User ${user._id} left conversation ${data.conversationId}`);
  });

  // Send message
  socket.on('send_message', async (data) => {
    // Emit to room except sender
    socket.to(data.conversationId).emit('new_message', data);
    
    // Emit delivered status back to sender
    socket.emit('message_delivered', { 
      messageId: data._id, 
      userId: user._id 
    });
  });

  // Typing indicator
  socket.on('typing', (data) => {
    socket.to(data.conversationId).emit('typing', { 
      conversationId: data.conversationId, 
      userId: user._id, 
      isTyping: data.isTyping 
    });
  });

  // Message read status
  socket.on('message_read', async (data) => {
    // Broadcast to room that messages were read
    socket.to(data.conversationId).emit('message_read', { 
      conversationId: data.conversationId, 
      messageIds: data.messageIds, 
      userId: user._id 
    });
  });

  // Create conversation
  socket.on('create_conversation', (data) => {
    // Broadcast new conversation to relevant users
    data.members.forEach(memberId => {
      const memberSocketId = connectedUsers.get(memberId.toString());
      if (memberSocketId) {
        io.to(memberSocketId).emit('conversation_updated', data);
      }
    });
  });

  // Disconnect
  socket.on('disconnect', async () => {
    console.log('User disconnected:', user._id);
    
    // Remove user from connected users
    connectedUsers.delete(user._id.toString());
    
    // Update user status to offline
    try {
      const User = require('./models/User');
      await User.findByIdAndUpdate(user._id, { 
        isOnline: false, 
        lastSeen: Date.now() 
      });
      
      // Broadcast user offline status
      socket.broadcast.emit('user_offline', { userId: user._id });
    } catch (error) {
      console.error('Error updating user status:', error);
    }
  });
});