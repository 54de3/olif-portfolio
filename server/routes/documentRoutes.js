
const express = require('express');
const router = express.Router();

const path = require('path');
const fs = require('fs');
const multer = require('multer');

const authMiddleware = require('../middleware/authMiddleware');

const {
  getDocuments,
  createDocument,
  updateDocument,
  deleteDocument
} = require('../controllers/documentController');

// CREATE UPLOAD DIRECTORY
const uploadDirectory = path.join(
  __dirname,
  '../uploads/documents'
);

if (!fs.existsSync(uploadDirectory)) {
  fs.mkdirSync(uploadDirectory, { recursive: true });
}

// MULTER STORAGE
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDirectory);
  },

  filename: (req, file, cb) => {
    const uniqueName =
      Date.now() +
      '-' +
      Math.round(Math.random() * 1E9) +
      path.extname(file.originalname).toLowerCase();

    cb(null, uniqueName);
  }
});

// ALLOWED FILE TYPES
const allowedTypes = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.ms-powerpoint',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'text/plain'
];

// FILE VALIDATION
const fileFilter = (req, file, cb) => {
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(
      new Error(
        'Only PDF, Word, Excel, PowerPoint and TXT files are allowed.'
      )
    );
  }
};

// MULTER CONFIGURATION
const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024
  }
});

// DOCUMENT ROUTES
router.get('/', authMiddleware, getDocuments);

router.post(
  '/',
  authMiddleware,
  upload.single('document'),
  createDocument
);

router.put(
  '/:id',
  authMiddleware,
  upload.single('document'),
  updateDocument
);

router.delete(
  '/:id',
  authMiddleware,
  deleteDocument
);

module.exports = router;
