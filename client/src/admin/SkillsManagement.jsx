
import { useEffect, useState } from 'react';
import './SkillsManagement.css';

const API_URL = 'http://localhost:5000/api';

const initialFormData = {
  name: '',
  category: 'Frontend',
  level: 'Beginner',
  icon: ''
};

function SkillsManagement() {
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [formData, setFormData] = useState(initialFormData);

  const token = sessionStorage.getItem('adminToken');

  // FETCH SKILLS
  useEffect(() => {
    let ignore = false;

    Promise.resolve()
      .then(() => fetch(`${API_URL}/skills`))
      .then(async response => {
        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || 'Failed to load skills');
        }

        if (!ignore) {
          setSkills(result.data || []);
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

  // HANDLE INPUT
  const handleChange = (event) => {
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

  // ADD OR UPDATE SKILL
  const handleSubmit = async (event) => {
    event.preventDefault();

    setError('');
    setSuccess('');

    if (!formData.name.trim()) {
      setError('Please enter skill name.');
      return;
    }

    try {
      setSaving(true);

      const isEditing = Boolean(editingId);

      const response = await fetch(
        isEditing
          ? `${API_URL}/skills/${editingId}`
          : `${API_URL}/skills`,
        {
          method: isEditing ? 'PUT' : 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            ...formData,
            name: formData.name.trim()
          })
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || 'Failed to save skill'
        );
      }

      if (isEditing) {
        setSkills(prev =>
          prev.map(skill =>
            skill._id === editingId ? result.data : skill
          )
        );

        setSuccess('Skill updated successfully!');
      } else {
        setSkills(prev => [result.data, ...prev]);
        setSuccess('Skill added successfully!');
      }

      resetForm();

    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  // EDIT SKILL
  const handleEdit = (skill) => {
    setFormData({
      name: skill.name || '',
      category: skill.category || 'Frontend',
      level: skill.level || 'Beginner',
      icon: skill.icon || ''
    });

    setEditingId(skill._id);
    setShowForm(true);
    setError('');
    setSuccess('');
  };

  // DELETE SKILL
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this skill?'
    );

    if (!confirmed) return;

    setError('');
    setSuccess('');

    try {
      setDeleting(id);

      const response = await fetch(`${API_URL}/skills/${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || 'Failed to delete skill'
        );
      }

      setSkills(prev =>
        prev.filter(skill => skill._id !== id)
      );

      if (editingId === id) {
        resetForm();
      }

      setSuccess('Skill deleted successfully!');

    } catch (err) {
      setError(err.message);
    } finally {
      setDeleting('');
    }
  };

  return (
    <div className="skills-management">

      {/* HEADER */}
      <div className="skills-header">
        <div>
          <h2>Skills Management</h2>
          <p>Manage your technical and professional skills.</p>
        </div>

        <button
          type="button"
          onClick={() => {
            if (showForm) {
              resetForm();
            } else {
              setFormData(initialFormData);
              setEditingId(null);
              setShowForm(true);
            }

            setError('');
            setSuccess('');
          }}
        >
          {showForm ? 'Cancel' : '+ Add New Skill'}
        </button>
      </div>

      {/* MESSAGES */}
      {success && (
        <div className="skill-success">
          {success}
        </div>
      )}

      {error && (
        <div className="skill-error">
          {error}
        </div>
      )}

      {/* STATISTICS */}
      <div className="skills-stats">
        <div className="skill-stat-card">
          <h3>Total Skills</h3>
          <p>{skills.length}</p>
        </div>

        <div className="skill-stat-card">
          <h3>Frontend Skills</h3>
          <p>
            {skills.filter(
              skill => skill.category === 'Frontend'
            ).length}
          </p>
        </div>

        <div className="skill-stat-card">
          <h3>Backend Skills</h3>
          <p>
            {skills.filter(
              skill => skill.category === 'Backend'
            ).length}
          </p>
        </div>
      </div>

      {/* ADD / EDIT FORM */}
      {showForm && (
        <div className="skill-form-container">
          <h3>{editingId ? 'Edit Skill' : 'Add New Skill'}</h3>

          <form onSubmit={handleSubmit}>
            <input
              type="text"
              name="name"
              placeholder="Skill Name (e.g. React)"
              value={formData.name}
              onChange={handleChange}
              required
            />

            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
            >
              <option value="Frontend">Frontend</option>
              <option value="Backend">Backend</option>
              <option value="Database">Database</option>
              <option value="Tools">Tools</option>
              <option value="Other">Other</option>
            </select>

            <select
              name="level"
              value={formData.level}
              onChange={handleChange}
            >
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>

            <input
              type="text"
              name="icon"
              placeholder="Skill Icon (optional, e.g. ⚛️)"
              value={formData.icon}
              onChange={handleChange}
            />

            <div className="skill-form-actions">
              <button
                type="submit"
                disabled={saving}
              >
                {saving
                  ? 'Saving...'
                  : editingId
                    ? 'Update Skill'
                    : 'Save Skill'}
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

      {/* SKILLS LIST */}
      <div className="skills-content">
        {loading ? (
          <p>Loading skills...</p>
        ) : skills.length === 0 ? (
          <div className="empty-skills">
            <h3>No Skills Found</h3>
            <p>Add your first skill to get started.</p>
          </div>
        ) : (
          <div className="skills-list">
            {skills.map(skill => (
              <div
                className="skill-card"
                key={skill._id}
              >
                <h3>
                  {skill.icon && `${skill.icon} `}
                  {skill.name}
                </h3>

                <p>Category: {skill.category}</p>
                <p>Level: {skill.level}</p>

                <div className="skill-card-actions">
                  <button
                    type="button"
                    onClick={() => handleEdit(skill)}
                    disabled={saving || Boolean(deleting)}
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(skill._id)}
                    disabled={Boolean(deleting) || saving}
                  >
                    {deleting === skill._id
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

export default SkillsManagement;
