
const Education = require('../models/Education');

// GET ALL EDUCATION
const getEducations = async (req, res) => {
  try {
    const educations = await Education.find().sort({
      startDate: -1
    });

    res.status(200).json({
      success: true,
      data: educations
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch education records.',
      error: error.message
    });
  }
};

// CREATE EDUCATION
const createEducation = async (req, res) => {
  try {
    const {
      institution,
      degree,
      fieldOfStudy,
      startDate,
      endDate,
      currentlyStudying,
      description
    } = req.body;

    if (
      !institution ||
      !degree ||
      !fieldOfStudy ||
      !startDate ||
      !description
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please fill in all required fields.'
      });
    }

    if (
      !currentlyStudying &&
      endDate &&
      new Date(endDate) < new Date(startDate)
    ) {
      return res.status(400).json({
        success: false,
        message: 'End date cannot be earlier than start date.'
      });
    }

    const education = await Education.create({
      institution,
      degree,
      fieldOfStudy,
      startDate,
      endDate: currentlyStudying ? null : endDate || null,
      currentlyStudying: Boolean(currentlyStudying),
      description
    });

    res.status(201).json({
      success: true,
      message: 'Education added successfully.',
      data: education
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to create education.',
      error: error.message
    });
  }
};

// UPDATE EDUCATION
const updateEducation = async (req, res) => {
  try {
    const {
      institution,
      degree,
      fieldOfStudy,
      startDate,
      endDate,
      currentlyStudying,
      description
    } = req.body;

    if (
      !institution ||
      !degree ||
      !fieldOfStudy ||
      !startDate ||
      !description
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please fill in all required fields.'
      });
    }

    if (
      !currentlyStudying &&
      endDate &&
      new Date(endDate) < new Date(startDate)
    ) {
      return res.status(400).json({
        success: false,
        message: 'End date cannot be earlier than start date.'
      });
    }

    const education = await Education.findByIdAndUpdate(
      req.params.id,
      {
        institution,
        degree,
        fieldOfStudy,
        startDate,
        endDate: currentlyStudying ? null : endDate || null,
        currentlyStudying: Boolean(currentlyStudying),
        description
      },
      {
        new: true,
        runValidators: true
      }
    );

    if (!education) {
      return res.status(404).json({
        success: false,
        message: 'Education record not found.'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Education updated successfully.',
      data: education
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to update education.',
      error: error.message
    });
  }
};

// DELETE EDUCATION
const deleteEducation = async (req, res) => {
  try {
    const education = await Education.findByIdAndDelete(
      req.params.id
    );

    if (!education) {
      return res.status(404).json({
        success: false,
        message: 'Education record not found.'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Education deleted successfully.'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to delete education.',
      error: error.message
    });
  }
};

module.exports = {
  getEducations,
  createEducation,
  updateEducation,
  deleteEducation
};
