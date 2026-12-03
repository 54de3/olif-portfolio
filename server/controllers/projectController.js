
const Project = require('../models/Project');

// ================= CREATE PROJECT =================

const createProject = async (req, res) => {
  try {
    const {
      title,
      description,
      technologies,
      status,
      githubLink,
      liveDemoLink
    } = req.body;

    if (!title || !description || !technologies) {
      return res.status(400).json({
        success: false,
        message: 'Please provide title, description and technologies.'
      });
    }

    const project = await Project.create({
      title,
      description,
      technologies,
      status,
      githubLink,
      liveDemoLink
    });

    return res.status(201).json({
      success: true,
      message: 'Project created successfully.',
      data: project
    });

  } catch (error) {
    console.error('Create project error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to create project.'
    });
  }
};

// ================= GET ALL PROJECTS =================

const getProjects = async (req, res) => {
  try {
    const projects = await Project.find().sort({
      createdAt: -1
    });

    return res.status(200).json({
      success: true,
      data: projects
    });

  } catch (error) {
    console.error('Get projects error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to fetch projects.'
    });
  }
};

// ================= UPDATE PROJECT =================

const updateProject = async (req, res) => {
  try {
    const project = await Project.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true
      }
    );

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found.'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Project updated successfully.',
      data: project
    });

  } catch (error) {
    console.error('Update project error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to update project.'
    });
  }
};

// ================= DELETE PROJECT =================

const deleteProject = async (req, res) => {
  try {
    const project = await Project.findByIdAndDelete(
      req.params.id
    );

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found.'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Project deleted successfully.'
    });

  } catch (error) {
    console.error('Delete project error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to delete project.'
    });
  }
};

module.exports = {
  createProject,
  getProjects,
  updateProject,
  deleteProject
};
