
import { useEffect, useState } from 'react';
import './EducationManagement.css';

const API_URL = 'http://localhost:5000/api';

const initialFormData = {
  institution: '',
  degree: '',
  fieldOfStudy: '',
  startDate: '',
  endDate: '',
  currentlyStudying: false,
  description: ''
};

function EducationManagement() {
  const [educations, setEducations] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [formData, setFormData] = useState(initialFormData);

  // FETCH EDUCATION
  useEffect(() => {
    let ignore = false;

    fetch(`${API_URL}/education`)
      .then(async response => {
        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || 'Failed to fetch education.');
        }

        if (!ignore) {
          setEducations(result.data || []);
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
    const { name, value, type, checked } = event.target;

    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
      ...(name === 'currentlyStudying' && checked
        ? { endDate: '' }
        : {})
    }));
  };

  // RESET FORM
  const resetForm = () => {
    setFormData(initialFormData);
    setEditingId(null);
    setShowForm(false);
  };

  // OPEN EDIT FORM
  const handleEdit = education => {
    setFormData({
      institution: education.institution || '',
      degree: education.degree || '',
      fieldOfStudy: education.fieldOfStudy || '',
      startDate: education.startDate
        ? new Date(education.startDate).toISOString().slice(0, 10)
        : '',
      endDate: education.endDate
        ? new Date(education.endDate).toISOString().slice(0, 10)
        : '',
      currentlyStudying: Boolean(education.currentlyStudying),
      description: education.description || ''
    });

    setEditingId(education._id);
    setShowForm(true);
    setError('');
    setSuccess('');
  };

  // ADD OR UPDATE EDUCATION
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
      !formData.currentlyStudying &&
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
        ? `${API_URL}/education/${editingId}`
        : `${API_URL}/education`;

      const response = await fetch(url, {
        method: isEditing ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          ...formData,
          endDate: formData.currentlyStudying
            ? null
            : formData.endDate || null
        })
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Failed to save education.');
      }

      if (isEditing) {
        setEducations(prev =>
          prev.map(item =>
            item._id === editingId ? result.data : item
          )
        );

        setSuccess('Education updated successfully!');
      } else {
        setEducations(prev => [result.data, ...prev]);
        setSuccess('Education added successfully!');
      }

      resetForm();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  // DELETE EDUCATION
  const handleDelete = async id => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this education record?'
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
      const response = await fetch(`${API_URL}/education/${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Failed to delete education.');
      }

      setEducations(prev => prev.filter(item => item._id !== id));
      setSuccess('Education deleted successfully!');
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
    <div className="education-management">

      {/* HEADER */}
      <div className="education-header">
        <div>
          <h2>Education Management</h2>
          <p>Manage your academic background and qualifications.</p>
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
          {showForm ? 'Cancel' : '+ Add New Education'}
        </button>
      </div>

      {/* MESSAGES */}
      {error && <div className="error-message">{error}</div>}
      {success && <div className="success-message">{success}</div>}

      {/* FORM */}
      {showForm && (
        <div className="education-form-container">
          <h3>{editingId ? 'Edit Education' : 'Add New Education'}</h3>

          <form onSubmit={handleSubmit}>
            <div className="education-form-grid">

              <input
                type="text"
                name="institution"
                placeholder="Institution / University Name"
                value={formData.institution}
                onChange={handleChange}
                required
              />

              <input
                type="text"
                name="degree"
                placeholder="Degree / Qualification"
                value={formData.degree}
                onChange={handleChange}
                required
              />

              <input
                type="text"
                name="fieldOfStudy"
                placeholder="Field of Study"
                value={formData.fieldOfStudy}
                onChange={handleChange}
                required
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
                  disabled={formData.currentlyStudying}
                  required={!formData.currentlyStudying}
                />
              </div>
            </div>

            <label className="education-current-checkbox">
              <input
                type="checkbox"
                name="currentlyStudying"
                checked={formData.currentlyStudying}
                onChange={handleChange}
              />
              I am currently studying here
            </label>

            <textarea
              name="description"
              placeholder="Describe your education, achievements, or activities..."
              value={formData.description}
              onChange={handleChange}
              rows="5"
              required
            />

            <div className="education-form-actions">
              <button type="submit" disabled={saving}>
                {saving
                  ? 'Saving...'
                  : editingId
                    ? 'Update Education'
                    : 'Save Education'}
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

      {/* EDUCATION LIST */}
      <div className="education-content">
        {loading ? (
          <p>Loading education...</p>
        ) : educations.length === 0 ? (
          <div className="empty-educations">
            <h3>No Education Found</h3>
            <p>Add your first education record.</p>
          </div>
        ) : (
          <div className="education-list">
            {educations.map(education => (
              <div className="education-card" key={education._id}>
                <h3>{education.degree}</h3>
                <h4>{education.institution}</h4>

                <p>{education.fieldOfStudy}</p>

                <p>
                  {formatDate(education.startDate)} -{' '}
                  {education.currentlyStudying
                    ? 'Present'
                    : formatDate(education.endDate)}
                </p>

                {education.description && (
                  <p>{education.description}</p>
                )}

                <div className="education-form-actions">
                  <button
                    type="button"
                    onClick={() => handleEdit(education)}
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(education._id)}
                    disabled={deletingId === education._id}
                  >
                    {deletingId === education._id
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

export default EducationManagement;
