
const express = require('express');
const router = express.Router();

const {
  getNotifications,
  getUnreadCount,
  markAsRead
} = require('../controllers/notificationController');

const authMiddleware = require('../middleware/authMiddleware');

// Protect all notification routes
router.use(authMiddleware);

// Get all notifications
router.get('/', getNotifications);

// Get unread notification count
router.get('/unread-count', getUnreadCount);

// Mark notification as read
router.patch('/:id/read', markAsRead);

module.exports = router;
