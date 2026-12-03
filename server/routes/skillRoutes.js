
const express = require('express');
const router = express.Router();

const {
  createSkill,
  getSkills,
  updateSkill,
  deleteSkill
} = require('../controllers/skillController');

const authMiddleware = require('../middleware/authMiddleware');

// Get all skills
router.get('/', getSkills);

// Create skill
router.post('/', authMiddleware, createSkill);

// Update skill
router.put('/:id', authMiddleware, updateSkill);

// Delete skill
router.delete('/:id', authMiddleware, deleteSkill);

module.exports = router;
