
const express = require('express');
const router = express.Router();

const {
  getProfile,
  getPublicProfile,
  saveProfile
} = require('../controllers/profileController');

const authMiddleware = require('../middleware/authMiddleware');

// Public route - Homepage
router.get('/public', getPublicProfile);

// Protected route - Get Profile (Admin)
router.get('/', authMiddleware, getProfile);

// Protected route - Create or Update Profile (Admin)
router.put('/', authMiddleware, saveProfile);

module.exports = router;
