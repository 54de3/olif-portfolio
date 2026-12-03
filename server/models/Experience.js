
const mongoose = require('mongoose');

const experienceSchema = new mongoose.Schema(
  {
    position: {
      type: String,
      required: true,
      trim: true
    },

    company: {
      type: String,
      required: true,
      trim: true
    },

    employmentType: {
      type: String,
      enum: [
        'Full-time',
        'Part-time',
        'Internship',
        'Freelance',
        'Contract'
      ],
      default: 'Full-time'
    },

    location: {
      type: String,
      default: ''
    },

    startDate: {
      type: Date,
      required: true
    },

    endDate: {
      type: Date,
      default: null
    },

    description: {
      type: String,
      required: true
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Experience', experienceSchema);
