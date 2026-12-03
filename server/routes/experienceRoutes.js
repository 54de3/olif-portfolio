
const express = require('express');
const router = express.Router();

const {
  createExperience,
  getExperiences,
  updateExperience,
  deleteExperience
} = require('../controllers/experienceController');

const authMiddleware = require('../middleware/authMiddleware');

// GET ALL EXPERIENCES
router.get('/', getExperiences);

// CREATE EXPERIENCE
router.post('/', authMiddleware, createExperience);

// UPDATE EXPERIENCE
router.put('/:id', authMiddleware, updateExperience);

// DELETE EXPERIENCE
router.delete('/:id', authMiddleware, deleteExperience);

module.exports = router;
