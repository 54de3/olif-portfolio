
const express = require('express');
const router = express.Router();

const {
  getEducations,
  createEducation,
  updateEducation,
  deleteEducation
} = require('../controllers/educationController');

const authMiddleware = require('../middleware/authMiddleware');

// GET ALL EDUCATION (PUBLIC)
router.get('/', getEducations);

// CREATE EDUCATION (ADMIN ONLY)
router.post('/', authMiddleware, createEducation);

// UPDATE EDUCATION (ADMIN ONLY)
router.put('/:id', authMiddleware, updateEducation);

// DELETE EDUCATION (ADMIN ONLY)
router.delete('/:id', authMiddleware, deleteEducation);

module.exports = router;
