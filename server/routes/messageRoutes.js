
const express = require('express');
const router = express.Router();

const {
  createMessage,
  getMessages,
  markMessageAsRead,
  deleteMessage
} = require('../controllers/messageController');

const authMiddleware = require('../middleware/authMiddleware');

// Public route: Visitors can send messages
router.post('/', createMessage);

// Protected route: Admin can view all messages
router.get('/', authMiddleware, getMessages);

// Protected route: Admin can mark a message as read
router.patch('/:id/read', authMiddleware, markMessageAsRead);

// Protected route: Admin can delete a message
router.delete('/:id', authMiddleware, deleteMessage);

module.exports = router;
