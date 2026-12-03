
const mongoose = require('mongoose');

const graduateSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: true,
      trim: true
    },

    studentId: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },

    department: {
      type: String,
      required: true,
      trim: true
    },

    degree: {
      type: String,
      required: true,
      trim: true
    },

    graduationYear: {
      type: Number,
      required: true
    },

    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: ''
    },

    profileImage: {
      type: String,
      default: ''
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Graduate', graduateSchema);
