const multer = require('multer');
const path = require('path');
const fs = require('fs');
const File = require('../models/File');
const asyncHandler = require('../utils/asyncHandler');

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = 'uploads/';
    
    // Create uploads directory if it doesn't exist
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

// File filter to allow only specific file types
const fileFilter = (req, file, cb) => {
  // Allowed file types
  const allowedTypes = /jpeg|jpg|png|gif|pdf|doc|docx|txt|mp4|mov|avi/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);

  if (mimetype && extname) {
    return cb(null, true);
  } else {
    cb(new Error('Only images, documents, and videos are allowed!'));
  }
};

// Initialize multer
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  },
  fileFilter: fileFilter
});

// @desc    Upload file
// @route   POST /api/uploads
// @access  Private
const uploadFile = asyncHandler(async (req, res) => {
  if (!req.file) {
    res.status(400);
    throw new Error('No file uploaded');
  }

  try {
    // Save file info to database
    const file = await File.create({
      originalName: req.file.originalname,
      fileName: req.file.filename,
      filePath: req.file.path,
      mimeType: req.file.mimetype,
      size: req.file.size,
      uploadedBy: req.user._id,
    });

    res.status(201).json({
      _id: file._id,
      originalName: file.originalName,
      fileName: file.fileName,
      filePath: file.filePath,
      url: `${req.protocol}://${req.get('host')}/${file.filePath}`,
      mimeType: file.mimeType,
      size: file.size,
    });
  } catch (error) {
    res.status(400);
    throw new Error(error.message);
  }
});

// @desc    Get file by ID
// @route   GET /api/uploads/:id
// @access  Private
const getFileById = asyncHandler(async (req, res) => {
  try {
    const file = await File.findById(req.params.id);

    if (!file) {
      res.status(404);
      throw new Error('File not found');
    }

    res.json({
      _id: file._id,
      originalName: file.originalName,
      fileName: file.fileName,
      url: `${req.protocol}://${req.get('host')}/${file.filePath}`,
      mimeType: file.mimeType,
      size: file.size,
      uploadedBy: file.uploadedBy,
      createdAt: file.createdAt,
    });
  } catch (error) {
    res.status(400);
    throw new Error(error.message);
  }
});

module.exports = {
  upload: upload.single('file'),
  uploadFile,
  getFileById,
};