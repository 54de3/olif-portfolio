
const mongoose = require('mongoose');
const Graduate = require('../models/Graduate');

// GET ALL GRADUATES
const getGraduates = async (req, res) => {
  try {
    const graduates = await Graduate.find().sort({
      graduationYear: -1,
      createdAt: -1
    });

    return res.status(200).json({
      success: true,
      data: graduates
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch graduates.',
      error: error.message
    });
  }
};

// CREATE GRADUATE
const createGraduate = async (req, res) => {
  try {
    const {
      fullName,
      studentId,
      department,
      degree,
      graduationYear,
      email,
      profileImage
    } = req.body;

    if (
      !fullName?.trim() ||
      !studentId?.trim() ||
      !department?.trim() ||
      !degree?.trim() ||
      graduationYear === undefined ||
      graduationYear === null ||
      graduationYear === ''
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required graduate information.'
      });
    }

    const parsedYear = Number(graduationYear);

    if (
      !Number.isInteger(parsedYear) ||
      parsedYear < 1900 ||
      parsedYear > 2100
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid graduation year.'
      });
    }

    const existingGraduate = await Graduate.findOne({
      studentId: studentId.trim()
    });

    if (existingGraduate) {
      return res.status(409).json({
        success: false,
        message: 'A graduate with this Student ID already exists.'
      });
    }

    const graduate = await Graduate.create({
      fullName: fullName.trim(),
      studentId: studentId.trim(),
      department: department.trim(),
      degree: degree.trim(),
      graduationYear: parsedYear,
      email: email?.trim() || '',
      profileImage: profileImage || ''
    });

    return res.status(201).json({
      success: true,
      message: 'Graduate created successfully.',
      data: graduate
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'This Student ID already exists.'
      });
    }

    return res.status(500).json({
      success: false,
      message: 'Failed to create graduate.',
      error: error.message
    });
  }
};

// UPDATE GRADUATE
const updateGraduate = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid graduate ID.'
      });
    }

    const graduate = await Graduate.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true
      }
    );

    if (!graduate) {
      return res.status(404).json({
        success: false,
        message: 'Graduate not found.'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Graduate updated successfully.',
      data: graduate
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'This Student ID already exists.'
      });
    }

    return res.status(500).json({
      success: false,
      message: 'Failed to update graduate.',
      error: error.message
    });
  }
};

// DELETE GRADUATE
const deleteGraduate = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid graduate ID.'
      });
    }

    const graduate = await Graduate.findByIdAndDelete(req.params.id);

    if (!graduate) {
      return res.status(404).json({
        success: false,
        message: 'Graduate not found.'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Graduate deleted successfully.'
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to delete graduate.',
      error: error.message
    });
  }
};

module.exports = {
  getGraduates,
  createGraduate,
  updateGraduate,
  deleteGraduate
};
