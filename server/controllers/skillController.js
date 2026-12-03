
const Skill = require('../models/Skill');

// CREATE SKILL
const createSkill = async (req, res) => {
  try {
    const { name, category, level, icon } = req.body;

    if (!name || !category || !level) {
      return res.status(400).json({
        success: false,
        message: 'Name, category and level are required.'
      });
    }

    const skill = await Skill.create({
      name,
      category,
      level,
      icon
    });

    res.status(201).json({
      success: true,
      message: 'Skill created successfully.',
      data: skill
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// GET ALL SKILLS
const getSkills = async (req, res) => {
  try {
    const skills = await Skill.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: skills
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// UPDATE SKILL
const updateSkill = async (req, res) => {
  try {
    const skill = await Skill.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true
      }
    );

    if (!skill) {
      return res.status(404).json({
        success: false,
        message: 'Skill not found.'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Skill updated successfully.',
      data: skill
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// DELETE SKILL
const deleteSkill = async (req, res) => {
  try {
    const skill = await Skill.findByIdAndDelete(req.params.id);

    if (!skill) {
      return res.status(404).json({
        success: false,
        message: 'Skill not found.'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Skill deleted successfully.'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = {
  createSkill,
  getSkills,
  updateSkill,
  deleteSkill
};
