
const express = require('express');
const router = express.Router();

const authMiddleware = require('../middleware/authMiddleware');

const {
  adminLogin,
  googleLogin,
  changePassword,
  forgotPassword,
  resetPassword
} = require('../controllers/authController');

// Admin login
router.post('/login', adminLogin);

// Google admin login
router.post('/google', googleLogin);

// Change admin password (protected)
router.post('/change-password', authMiddleware, changePassword);

// Forgot password
router.post('/forgot-password', forgotPassword);

// Reset password
router.post('/reset-password/:token', resetPassword);

module.exports = router;
