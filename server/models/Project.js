
const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true
    },

    description: {
      type: String,
      required: true,
      trim: true
    },

    technologies: {
      type: [String],
      required: true
    },

    status: {
      type: String,
      enum: ['Completed', 'In Progress'],
      default: 'In Progress'
    },

    githubLink: {
      type: String,
      default: ''
    },

    liveDemoLink: {
      type: String,
      default: ''
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Project', projectSchema);
