
const Dashboard = require('../models/Dashboard');

// Get dashboard statistics
const getDashboardStats = async (req, res) => {
  try {
    let dashboard = await Dashboard.findOne();

    // Create default statistics if none exist
    if (!dashboard) {
      dashboard = await Dashboard.create({});
    }

    res.status(200).json({
      success: true,
      message: 'Dashboard statistics retrieved successfully',
      data: dashboard
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve dashboard statistics',
      error: error.message
    });
  }
};

module.exports = {
  getDashboardStats
};
