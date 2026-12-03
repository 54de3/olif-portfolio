
const mongoose = require('mongoose');

const dashboardSchema = new mongoose.Schema(
  {
    totalProjects: {
      type: Number,
      default: 0
    },
    totalSkills: {
      type: Number,
      default: 0
    },
    totalExperience: {
      type: Number,
      default: 0
    },
    totalMessages: {
      type: Number,
      default: 0
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Dashboard', dashboardSchema);
