
const Experience = require('../models/Experience');

// CREATE EXPERIENCE
const createExperience = async (req, res) => {
  try {
    const {
      position,
      company,
      employmentType,
      location,
      startDate,
      endDate,
      description
    } = req.body;

    if (!position || !company || !startDate || !description) {
      return res.status(400).json({
        success: false,
        message: 'Position, company, start date and description are required.'
      });
    }

    const experience = await Experience.create({
      position,
      company,
      employmentType,
      location,
      startDate,
      endDate: endDate || null,
      description
    });

    res.status(201).json({
      success: true,
      message: 'Experience created successfully.',
      data: experience
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// GET ALL EXPERIENCES
const getExperiences = async (req, res) => {
  try {
    const experiences = await Experience.find()
      .sort({ startDate: -1 });

    res.status(200).json({
      success: true,
      data: experiences
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// UPDATE EXPERIENCE
const updateExperience = async (req, res) => {
  try {
    const experience = await Experience.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true
      }
    );

    if (!experience) {
      return res.status(404).json({
        success: false,
        message: 'Experience not found.'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Experience updated successfully.',
      data: experience
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// DELETE EXPERIENCE
const deleteExperience = async (req, res) => {
  try {
    const experience = await Experience.findByIdAndDelete(
      req.params.id
    );

    if (!experience) {
      return res.status(404).json({
        success: false,
        message: 'Experience not found.'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Experience deleted successfully.'
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = {
  createExperience,
  getExperiences,
  updateExperience,
  deleteExperience
};
