# Real-Time Chat Application

A professional real-time chat application built with the MERN stack (MongoDB, Express.js, React.js, Node.js) and Socket.io for instant messaging.

## Features

- Real-time one-to-one and group chat
- User authentication with JWT and bcrypt
- Online/offline user status indicators
- Typing indicators
- Message notifications
- Persistent message storage in MongoDB
- Responsive UI with TailwindCSS
- Profile picture upload (Cloudinary)
- Deployable on Render, Vercel, and MongoDB Atlas

## Tech Stack

- **Frontend**: React.js, TailwindCSS
- **Backend**: Node.js, Express.js
- **Database**: MongoDB with Mongoose
- **Real-time Communication**: Socket.io
- **Authentication**: JWT, bcrypt
- **Image Upload**: Cloudinary (optional)
- **Deployment**: Render (backend), Vercel (frontend), MongoDB Atlas (database)

## Folder Structure

```
real-time-chat-app/
│
├── backend/
│   ├── server.js
│   ├── config/db.js
│   ├── models/User.js, Message.js, Chat.js
│   ├── routes/userRoutes.js, chatRoutes.js
│   ├── controllers/userController.js, chatController.js
│   ├── middleware/authMiddleware.js
│   └── .env
│
├── frontend/
│   ├── src/components/
│   │   ├── ChatBox.jsx, Sidebar.jsx, MessageInput.jsx, Navbar.jsx
│   ├── src/pages/Login.jsx, Signup.jsx, ChatPage.jsx
│   ├── src/context/SocketContext.jsx
│   ├── App.js, index.js
│   └── tailwind.config.js
│
└── README.md
```

## Setup Instructions

### Prerequisites

- Node.js (v14 or higher)
- MongoDB Atlas account
- Cloudinary account (optional)

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file with the following variables:
   ```
   PORT=5000
   MONGO_URI=your_mongodb_atlas_uri
   JWT_SECRET=your_jwt_secret
   NODE_ENV=development
   ```

4. Start the server:
   ```bash
   npm run dev
   ```

### Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Build the frontend for production (optional):
   ```bash
   npm run build
   ```

4. Start the development server:
   ```bash
   npm run dev
   ```

## Deployment

### Backend (Render)
1. Create a new Web Service on Render
2. Connect your GitHub repository
3. Set the build command: `npm install`
4. Set the start command: `node server.js`
5. Add environment variables in Render dashboard:
   - `NODE_ENV`: production
   - `MONGO_URI`: your MongoDB connection string
   - `JWT_SECRET`: your JWT secret
   - `CLIENT_URL`: your frontend URL (e.g., https://your-app.vercel.app)

### Frontend (Vercel)
1. Create a new project on Vercel
2. Connect your GitHub repository
3. Set the build command: `npm run build`
4. Set the output directory: `dist`
5. Add environment variables if needed:
   - `VITE_BACKEND_URL`: your backend URL (e.g., https://your-app.onrender.com)

### Database (MongoDB Atlas)
1. Create a MongoDB Atlas cluster
2. Whitelist all IPs (0.0.0.0/0) for testing
3. Create a database user
4. Get your connection string and add it to your backend `.env` file

## API Endpoints

### Authentication
- `POST /api/users/register` - Register a new user
- `POST /api/users/login` - Login user

### Chat
- `POST /api/chats` - Create a new chat
- `GET /api/chats` - Get all chats for a user
- `GET /api/chats/:id` - Get a specific chat
- `POST /api/chats/:id/messages` - Send a message in a chat

## Contributing

1. Fork the repository
2. Create a new branch
3. Make your changes
4. Submit a pull request

## License

This project is licensed under the MIT License.