
import { useState, useEffect } from 'react';
import './ProjectsManagement.css';

const API_URL = 'http://localhost:5000/api';

const initialFormData = {
  title: '',
  description: '',
  technologies: '',
  status: 'In Progress',
  githubLink: '',
  liveDemoLink: ''
};

function ProjectsManagement() {
  const [projects, setProjects] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [formData, setFormData] = useState(initialFormData);

  // GET ADMIN TOKEN
  const getToken = () => {
    const token = sessionStorage.getItem('adminToken');

    if (!token) {
      throw new Error('Please login again. Admin token not found.');
    }

    return token;
  };

  // FETCH PROJECTS WHEN COMPONENT MOUNTS
  useEffect(() => {
    let ignore = false;

    Promise.resolve()
      .then(() => {
        const token = sessionStorage.getItem('adminToken');

        if (!token) {
          throw new Error('Please login again. Admin token not found.');
        }

        return fetch(`${API_URL}/projects`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
      })
      .then(async (response) => {
        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result.message || 'Failed to fetch projects.'
          );
        }

        return result;
      })
      .then((result) => {
        if (!ignore) {
          setProjects(
            Array.isArray(result.data) ? result.data : []
          );
        }
      })
      .catch((err) => {
        if (!ignore) {
          setError(err.message || 'Something went wrong.');
        }
      })
      .finally(() => {
        if (!ignore) {
          setLoading(false);
        }
      });

    return () => {
      ignore = true;
    };
  }, []);

  // HANDLE INPUT
  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  // OPEN ADD FORM
  const handleAddProject = () => {
    setEditingId(null);
    setFormData(initialFormData);
    setShowForm(true);
    setError('');
    setSuccess('');
  };

  // OPEN EDIT FORM
  const handleEditProject = (project) => {
    setEditingId(project._id);

    setFormData({
      title: project.title || '',
      description: project.description || '',
      technologies: Array.isArray(project.technologies)
        ? project.technologies.join(', ')
        : '',
      status: project.status || 'In Progress',
      githubLink: project.githubLink || '',
      liveDemoLink: project.liveDemoLink || ''
    });

    setShowForm(true);
    setError('');
    setSuccess('');
  };

  // CREATE OR UPDATE PROJECT
  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);
      setError('');
      setSuccess('');

      const token = getToken();

      const projectData = {
        ...formData,
        technologies: formData.technologies
          .split(',')
          .map((technology) => technology.trim())
          .filter(Boolean)
      };

      const isEditing = Boolean(editingId);

      const url = isEditing
        ? `${API_URL}/projects/${editingId}`
        : `${API_URL}/projects`;

      const response = await fetch(url, {
        method: isEditing ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(projectData)
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || 'Failed to save project.'
        );
      }

      if (isEditing) {
        setProjects((previous) =>
          previous.map((project) =>
            project._id === editingId
              ? result.data
              : project
          )
        );

        setSuccess('Project updated successfully!');
      } else {
        setProjects((previous) => [
          result.data,
          ...previous
        ]);

        setSuccess('Project created successfully!');
      }

      setFormData(initialFormData);
      setEditingId(null);
      setShowForm(false);

    } catch (err) {
      setError(err.message || 'Something went wrong.');
    } finally {
      setSaving(false);
    }
  };

  // DELETE PROJECT
  const handleDeleteProject = async (projectId) => {
    const confirmDelete = window.confirm(
      'Are you sure you want to delete this project?'
    );

    if (!confirmDelete) {
      return;
    }

    try {
      setDeletingId(projectId);
      setError('');
      setSuccess('');

      const token = getToken();

      const response = await fetch(
        `${API_URL}/projects/${projectId}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || 'Failed to delete project.'
        );
      }

      setProjects((previous) =>
        previous.filter(
          (project) => project._id !== projectId
        )
      );

      setSuccess('Project deleted successfully!');

    } catch (err) {
      setError(err.message || 'Something went wrong.');
    } finally {
      setDeletingId(null);
    }
  };

  // CANCEL FORM
  const handleCancel = () => {
    setShowForm(false);
    setEditingId(null);
    setFormData(initialFormData);
    setError('');
  };

  return (
    <div className="projects-management">

      {/* HEADER */}
      <div className="projects-header">
        <div>
          <h2>Projects Management</h2>
          <p>Manage your portfolio projects.</p>
        </div>

        <button
          type="button"
          onClick={handleAddProject}
        >
          + Add New Project
        </button>
      </div>

      {/* SUCCESS AND ERROR */}
      {success && (
        <p className="project-success">{success}</p>
      )}

      {error && (
        <p className="project-error">{error}</p>
      )}

      {/* STATISTICS */}
      <div className="projects-stats">

        <div className="project-stat-card">
          <h3>Total Projects</h3>
          <p>{projects.length}</p>
        </div>

        <div className="project-stat-card">
          <h3>Completed</h3>
          <p>
            {projects.filter(
              (project) => project.status === 'Completed'
            ).length}
          </p>
        </div>

        <div className="project-stat-card">
          <h3>In Progress</h3>
          <p>
            {projects.filter(
              (project) => project.status === 'In Progress'
            ).length}
          </p>
        </div>

      </div>

      {/* ADD / EDIT FORM */}
      {showForm && (
        <div className="project-form-container">

          <h3>
            {editingId ? 'Edit Project' : 'Add New Project'}
          </h3>

          <form onSubmit={handleSubmit}>

            <input
              type="text"
              name="title"
              placeholder="Project Title"
              value={formData.title}
              onChange={handleChange}
              required
            />

            <textarea
              name="description"
              placeholder="Project Description"
              value={formData.description}
              onChange={handleChange}
              required
            />

            <input
              type="text"
              name="technologies"
              placeholder="Technologies (React, Node.js, MongoDB)"
              value={formData.technologies}
              onChange={handleChange}
              required
            />

            <select
              name="status"
              value={formData.status}
              onChange={handleChange}
            >
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
            </select>

            <input
              type="url"
              name="githubLink"
              placeholder="GitHub Link (optional)"
              value={formData.githubLink}
              onChange={handleChange}
            />

            <input
              type="url"
              name="liveDemoLink"
              placeholder="Live Demo Link (optional)"
              value={formData.liveDemoLink}
              onChange={handleChange}
            />

            <div className="project-form-actions">

              <button
                type="submit"
                disabled={saving}
              >
                {saving
                  ? 'Saving...'
                  : editingId
                    ? 'Update Project'
                    : 'Save Project'}
              </button>

              <button
                type="button"
                onClick={handleCancel}
                disabled={saving}
              >
                Cancel
              </button>

            </div>

          </form>
        </div>
      )}

      {/* PROJECT CONTENT */}
      <div className="projects-content">

        {loading ? (
          <p>Loading projects...</p>

        ) : projects.length === 0 ? (

          <div className="empty-projects">
            <h3>No Projects Yet</h3>
            <p>Start adding your portfolio projects here.</p>
          </div>

        ) : (

          <div className="projects-list">

            {projects.map((project) => (
              <div
                className="project-card"
                key={project._id}
              >
                <h3>{project.title}</h3>

                <p>{project.description}</p>

                <p>
                  <strong>Status:</strong> {project.status}
                </p>

                <p>
                  <strong>Technologies:</strong>{' '}
                  {Array.isArray(project.technologies)
                    ? project.technologies.join(', ')
                    : ''}
                </p>

                {project.githubLink && (
                  <a
                    href={project.githubLink}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    GitHub
                  </a>
                )}

                {project.liveDemoLink && (
                  <a
                    href={project.liveDemoLink}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Live Demo
                  </a>
                )}

                {/* PROJECT ACTIONS */}
                <div className="project-actions">

                  <button
                    type="button"
                    onClick={() => handleEditProject(project)}
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDeleteProject(project._id)}
                    disabled={deletingId === project._id}
                  >
                    {deletingId === project._id
                      ? 'Deleting...'
                      : 'Delete'}
                  </button>

                </div>

              </div>
            ))}

          </div>
        )}

      </div>

    </div>
  );
}

export default ProjectsManagement;
