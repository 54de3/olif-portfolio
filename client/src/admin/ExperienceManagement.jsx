
import { useEffect, useState } from 'react';
import './ExperienceManagement.css';

const API_URL = 'http://localhost:5000/api';

const initialFormData = {
  position: '',
  company: '',
  employmentType: 'Full-time',
  location: '',
  startDate: '',
  endDate: '',
  description: ''
};

function ExperienceManagement() {
  const [experiences, setExperiences] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [formData, setFormData] = useState(initialFormData);

  // FETCH EXPERIENCES
  useEffect(() => {
    let ignore = false;

    Promise.resolve()
      .then(() => fetch(`${API_URL}/experiences`))
      .then(async response => {
        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || 'Failed to fetch experiences.');
        }

        if (!ignore) {
          setExperiences(result.data || []);
        }
      })
      .catch(err => {
        if (!ignore) setError(err.message);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, []);

  // HANDLE INPUT CHANGES
  const handleChange = event => {
    const { name, value } = event.target;

    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // RESET FORM
  const resetForm = () => {
    setFormData(initialFormData);
    setEditingId(null);
    setShowForm(false);
  };

  // OPEN EDIT FORM
  const handleEdit = experience => {
    setFormData({
      position: experience.position || '',
      company: experience.company || '',
      employmentType: experience.employmentType || 'Full-time',
      location: experience.location || '',
      startDate: experience.startDate
        ? new Date(experience.startDate).toISOString().slice(0, 10)
        : '',
      endDate: experience.endDate
        ? new Date(experience.endDate).toISOString().slice(0, 10)
        : '',
      description: experience.description || ''
    });

    setEditingId(experience._id);
    setShowForm(true);
    setError('');
    setSuccess('');
  };

  // ADD OR UPDATE EXPERIENCE
  const handleSubmit = async event => {
    event.preventDefault();

    setError('');
    setSuccess('');

    const token = sessionStorage.getItem('adminToken');

    if (!token) {
      setError('Please login as administrator first.');
      return;
    }

    if (
      formData.endDate &&
      new Date(formData.endDate) < new Date(formData.startDate)
    ) {
      setError('End date cannot be earlier than start date.');
      return;
    }

    setSaving(true);

    try {
      const isEditing = Boolean(editingId);

      const url = isEditing
        ? `${API_URL}/experiences/${editingId}`
        : `${API_URL}/experiences`;

      const response = await fetch(url, {
        method: isEditing ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          ...formData,
          endDate: formData.endDate || null
        })
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || 'Failed to save experience.'
        );
      }

      if (isEditing) {
        setExperiences(prev =>
          prev.map(item =>
            item._id === editingId ? result.data : item
          )
        );

        setSuccess('Experience updated successfully!');
      } else {
        setExperiences(prev => [
          result.data,
          ...prev
        ]);

        setSuccess('Experience added successfully!');
      }

      resetForm();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  // DELETE EXPERIENCE
  const handleDelete = async id => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this experience?'
    );

    if (!confirmed) return;

    setError('');
    setSuccess('');

    const token = sessionStorage.getItem('adminToken');

    if (!token) {
      setError('Please login as administrator first.');
      return;
    }

    setDeletingId(id);

    try {
      const response = await fetch(
        `${API_URL}/experiences/${id}`,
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
          result.message || 'Failed to delete experience.'
        );
      }

      setExperiences(prev =>
        prev.filter(item => item._id !== id)
      );

      setSuccess('Experience deleted successfully!');
    } catch (err) {
      setError(err.message);
    } finally {
      setDeletingId(null);
    }
  };

  // FORMAT DATE
  const formatDate = date => {
    if (!date) return 'Present';

    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short'
    });
  };

  return (
    <div className="experience-management">

      {/* HEADER */}
      <div className="experience-header">
        <div>
          <h2>Experience Management</h2>
          <p>Manage your professional work experiences.</p>
        </div>

        <button
          type="button"
          onClick={() => {
            if (showForm) {
              resetForm();
            } else {
              setEditingId(null);
              setFormData(initialFormData);
              setShowForm(true);
            }

            setError('');
            setSuccess('');
          }}
        >
          {showForm ? 'Cancel' : '+ Add New Experience'}
        </button>
      </div>

      {/* MESSAGES */}
      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      {success && (
        <div className="success-message">
          {success}
        </div>
      )}

      {/* FORM */}
      {showForm && (
        <div className="experience-form-container">
          <h3>
            {editingId ? 'Edit Experience' : 'Add New Experience'}
          </h3>

          <form onSubmit={handleSubmit}>
            <div className="experience-form-grid">

              <input
                type="text"
                name="position"
                placeholder="Job Position"
                value={formData.position}
                onChange={handleChange}
                required
              />

              <input
                type="text"
                name="company"
                placeholder="Company Name"
                value={formData.company}
                onChange={handleChange}
                required
              />

              <select
                name="employmentType"
                value={formData.employmentType}
                onChange={handleChange}
              >
                <option value="Full-time">Full-time</option>
                <option value="Part-time">Part-time</option>
                <option value="Internship">Internship</option>
                <option value="Freelance">Freelance</option>
                <option value="Contract">Contract</option>
              </select>

              <input
                type="text"
                name="location"
                placeholder="Location"
                value={formData.location}
                onChange={handleChange}
              />

              <div>
                <label>Start Date</label>
                <input
                  type="date"
                  name="startDate"
                  value={formData.startDate}
                  onChange={handleChange}
                  required
                />
              </div>

              <div>
                <label>End Date</label>
                <input
                  type="date"
                  name="endDate"
                  value={formData.endDate}
                  min={formData.startDate}
                  onChange={handleChange}
                />
              </div>
            </div>

            <textarea
              name="description"
              placeholder="Describe your responsibilities and achievements..."
              value={formData.description}
              onChange={handleChange}
              rows="5"
              required
            />

            <div className="experience-form-actions">
              <button type="submit" disabled={saving}>
                {saving
                  ? 'Saving...'
                  : editingId
                    ? 'Update Experience'
                    : 'Save Experience'}
              </button>

              <button
                type="button"
                onClick={resetForm}
                disabled={saving}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* EXPERIENCE LIST */}
      <div className="experience-content">

        {loading ? (
          <p>Loading experiences...</p>
        ) : experiences.length === 0 ? (
          <div className="empty-experiences">
            <h3>No Experiences Found</h3>
            <p>Add your first professional experience.</p>
          </div>
        ) : (
          <div className="experience-list">
            {experiences.map(experience => (
              <div
                className="experience-card"
                key={experience._id}
              >
                <h3>{experience.position}</h3>
                <h4>{experience.company}</h4>

                <p>{experience.employmentType}</p>

                {experience.location && (
                  <p>{experience.location}</p>
                )}

                <p>
                  {formatDate(experience.startDate)} -{' '}
                  {formatDate(experience.endDate)}
                </p>

                <p>{experience.description}</p>

                <div className="experience-form-actions">
                  <button
                    type="button"
                    onClick={() => handleEdit(experience)}
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(experience._id)}
                    disabled={deletingId === experience._id}
                  >
                    {deletingId === experience._id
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

export default ExperienceManagement;
