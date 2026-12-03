
const express = require('express');
const router = express.Router();

const {
  createProject,
  getProjects,
  updateProject,
  deleteProject
} = require('../controllers/projectController');

const authMiddleware = require('../middleware/authMiddleware');

// Get projects publicly for the homepage
router.get('/public', getProjects);

// Get all projects for admin
router.get('/', authMiddleware, getProjects);

// Create new project
router.post('/', authMiddleware, createProject);

// Update project
router.put('/:id', authMiddleware, updateProject);

// Delete project
router.delete('/:id', authMiddleware, deleteProject);

module.exports = router;
