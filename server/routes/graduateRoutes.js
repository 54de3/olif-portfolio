
const express = require('express');
const router = express.Router();

const {
  getGraduates,
  createGraduate,
  updateGraduate,
  deleteGraduate
} = require('../controllers/graduateController');

const authMiddleware = require('../middleware/authMiddleware');

// GET ALL GRADUATES (PUBLIC)
router.get('/', getGraduates);

// CREATE GRADUATE (ADMIN ONLY)
router.post('/', authMiddleware, createGraduate);

// UPDATE GRADUATE (ADMIN ONLY)
router.put('/:id', authMiddleware, updateGraduate);

// DELETE GRADUATE (ADMIN ONLY)
router.delete('/:id', authMiddleware, deleteGraduate);

module.exports = router;
