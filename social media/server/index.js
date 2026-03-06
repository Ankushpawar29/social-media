require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const multer = require('multer');
const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');

const app = express();
const server = http.createServer(app);

// --- Middleware (Security & Performance) ---
app.use(cors({ origin: process.env.CLIENT_URL, methods: ["GET", "POST"] }));
app.use(express.json());
app.use(helmet()); // Basic security headers

// --- Database Connection ---
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB Connected'))
  .catch(err => console.log(err));

// --- Requirement: Cloudinary Config (File Upload) ---
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'social-media-app',
    allowed_formats: ['jpg', 'png', 'jpeg', 'mp4'], // Images and Video
    resource_type: 'auto' // Auto-detect image or video
  },
});

const upload = multer({ storage: storage });

// Upload Route
app.post('/api/upload', upload.single('file'), (req, res) => {
  res.json({ url: req.file.path, public_id: req.file.filename });
});

// --- Requirement: Socket.io (Real-time Notifications) ---
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL,
    methods: ["GET", "POST"]
  }
});

io.on('connection', (socket) => {
  console.log(`User Connected: ${socket.id}`);

  // Listen for a message/notification event
  socket.on("send_notification", (data) => {
    // Broadcast to everyone (or specific room)
    socket.broadcast.emit("receive_notification", data);
  });

  socket.on('disconnect', () => {
    console.log("User Disconnected", socket.id);
  });
});

// --- Start Server ---
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});