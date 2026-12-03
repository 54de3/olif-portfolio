
const Notification = require('../models/Notification');

// ================= GET ALL NOTIFICATIONS =================

const getNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find()
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: notifications.length,
      data: notifications
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve notifications.'
    });
  }
};

// ================= GET UNREAD COUNT =================

const getUnreadCount = async (req, res) => {
  try {
    const count = await Notification.countDocuments({
      isRead: false
    });

    res.status(200).json({
      success: true,
      count
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve unread count.'
    });
  }
};

// ================= MARK AS READ =================

const markAsRead = async (req, res) => {
  try {
    const notification = await Notification.findByIdAndUpdate(
      req.params.id,
      { isRead: true },
      { new: true, runValidators: true }
    );

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found.'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Notification marked as read.',
      data: notification
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to update notification.'
    });
  }
};

// ================= EXPORT =================

module.exports = {
  getNotifications,
  getUnreadCount,
  markAsRead
};
