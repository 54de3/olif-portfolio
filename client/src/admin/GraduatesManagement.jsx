
import { useEffect, useMemo, useState } from 'react';
import './GraduatesManagement.css';

const API_URL = 'http://localhost:5000/api/graduates';

const EMPTY_FORM = {
  fullName: '',
  studentId: '',
  department: '',
  degree: '',
  graduationYear: new Date().getFullYear(),
  email: '',
  profileImage: ''
};

const GraduatesManagement = () => {
  const [graduates, setGraduates] = useState([]);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showForm, setShowForm] = useState(false);

  // GET ADMIN TOKEN
  const getToken = () => sessionStorage.getItem('adminToken');

  // FETCH GRADUATES
  const fetchGraduates = async () => {
    try {
      const response = await fetch(API_URL);
      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Failed to fetch graduates.');
      }

      setGraduates(result.data || []);
      setError('');
    } catch (err) {
      setError(err.message || 'Unable to connect to the server.');
    }
  };

  // INITIAL DATA FETCH
  useEffect(() => {
    let isMounted = true;

    const loadGraduates = async () => {
      try {
        const response = await fetch(API_URL);
        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || 'Failed to fetch graduates.');
        }

        if (isMounted) {
          setGraduates(result.data || []);
          setError('');
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || 'Unable to connect to the server.');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadGraduates();

    return () => {
      isMounted = false;
    };
  }, []);

  // SEARCH GRADUATES
  const filteredGraduates = useMemo(() => {
    const search = searchTerm.trim().toLowerCase();

    if (!search) {
      return graduates;
    }

    return graduates.filter((graduate) =>
      [
        graduate.fullName,
        graduate.studentId,
        graduate.department,
        graduate.degree,
        graduate.email
      ].some((value) =>
        String(value || '').toLowerCase().includes(search)
      )
    );
  }, [graduates, searchTerm]);

  // HANDLE FORM INPUTS
  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  // OPEN ADD FORM
  const handleAdd = () => {
    setEditingId(null);
    setFormData({ ...EMPTY_FORM });
    setError('');
    setSuccess('');
    setShowForm(true);
  };

  // OPEN EDIT FORM
  const handleEdit = (graduate) => {
    setEditingId(graduate._id);

    setFormData({
      fullName: graduate.fullName || '',
      studentId: graduate.studentId || '',
      department: graduate.department || '',
      degree: graduate.degree || '',
      graduationYear: graduate.graduationYear || '',
      email: graduate.email || '',
      profileImage: graduate.profileImage || ''
    });

    setError('');
    setSuccess('');
    setShowForm(true);
  };

  // CLOSE FORM
  const handleCancel = () => {
    setShowForm(false);
    setEditingId(null);
    setFormData({ ...EMPTY_FORM });
    setError('');
  };

  // SAVE GRADUATE
  const handleSubmit = async (event) => {
    event.preventDefault();

    setError('');
    setSuccess('');

    const token = getToken();

    if (!token) {
      setError('Admin session expired. Please log in again.');
      return;
    }

    if (
      !formData.fullName.trim() ||
      !formData.studentId.trim() ||
      !formData.department.trim() ||
      !formData.degree.trim() ||
      !formData.graduationYear
    ) {
      setError('Please fill in all required fields.');
      return;
    }

    const year = Number(formData.graduationYear);

    if (!Number.isInteger(year) || year < 1900 || year > 2100) {
      setError('Please enter a valid graduation year.');
      return;
    }

    const payload = {
      ...formData,
      graduationYear: year
    };

    try {
      setSaving(true);

      const response = await fetch(
        editingId ? `${API_URL}/${editingId}` : API_URL,
        {
          method: editingId ? 'PUT' : 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify(payload)
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Failed to save graduate.');
      }

      setSuccess(
        editingId
          ? 'Graduate updated successfully!'
          : 'Graduate added successfully!'
      );

      setShowForm(false);
      setEditingId(null);
      setFormData({ ...EMPTY_FORM });

      await fetchGraduates();
    } catch (err) {
      setError(err.message || 'Something went wrong.');
    } finally {
      setSaving(false);
    }
  };

  // DELETE GRADUATE
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this graduate?'
    );

    if (!confirmed) {
      return;
    }

    const token = getToken();

    if (!token) {
      setError('Admin session expired. Please log in again.');
      return;
    }

    try {
      setError('');
      setSuccess('');

      const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Failed to delete graduate.');
      }

      setSuccess('Graduate deleted successfully!');

      await fetchGraduates();
    } catch (err) {
      setError(err.message || 'Failed to delete graduate.');
    }
  };

  return (
    <div className="graduates-management">

      {/* HEADER */}
      <div className="graduates-header">
        <div>
          <h2>Graduates Management</h2>
          <p>Manage and organize your university graduates.</p>
        </div>

        <button
          type="button"
          className="add-graduate-btn"
          onClick={handleAdd}
        >
          + Add Graduate
        </button>
      </div>

      {/* STATISTICS */}
      <div className="graduates-stats">
        <div className="graduate-stat-card">
          <h3>Total Graduates</h3>
          <strong>{graduates.length}</strong>
        </div>
      </div>

      {/* NOTIFICATIONS */}
      {error && (
        <p className="graduate-error">{error}</p>
      )}

      {success && (
        <p className="graduate-success">{success}</p>
      )}

      {/* ADD / EDIT FORM */}
      {showForm && (
        <div className="graduate-form-card">
          <h3>
            {editingId ? 'Edit Graduate' : 'Add New Graduate'}
          </h3>

          <form onSubmit={handleSubmit}>
            <div className="graduate-form-grid">

              <div className="graduate-form-group">
                <label htmlFor="fullName">Full Name *</label>
                <input
                  id="fullName"
                  name="fullName"
                  type="text"
                  value={formData.fullName}
                  onChange={handleChange}
                  placeholder="Enter full name"
                  required
                />
              </div>

              <div className="graduate-form-group">
                <label htmlFor="studentId">Student ID *</label>
                <input
                  id="studentId"
                  name="studentId"
                  type="text"
                  value={formData.studentId}
                  onChange={handleChange}
                  placeholder="Enter student ID"
                  required
                />
              </div>

              <div className="graduate-form-group">
                <label htmlFor="department">Department *</label>
                <input
                  id="department"
                  name="department"
                  type="text"
                  value={formData.department}
                  onChange={handleChange}
                  placeholder="Enter department"
                  required
                />
              </div>

              <div className="graduate-form-group">
                <label htmlFor="degree">Degree *</label>
                <select
                  id="degree"
                  name="degree"
                  value={formData.degree}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select degree</option>
                  <option value="Bachelor's Degree">Bachelor's Degree</option>
                  <option value="Master's Degree">Master's Degree</option>
                  <option value="PhD">PhD</option>
                  <option value="Diploma">Diploma</option>
                </select>
              </div>

              <div className="graduate-form-group">
                <label htmlFor="graduationYear">
                  Graduation Year *
                </label>
                <input
                  id="graduationYear"
                  name="graduationYear"
                  type="number"
                  min="1900"
                  max="2100"
                  value={formData.graduationYear}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="graduate-form-group">
                <label htmlFor="email">Email</label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Enter email address"
                />
              </div>

            </div>

            {/* FORM BUTTONS */}
            <div className="graduate-form-actions">
              <button
                type="submit"
                className="save-graduate-btn"
                disabled={saving}
              >
                {saving
                  ? 'Saving...'
                  : editingId
                    ? 'Update Graduate'
                    : 'Save Graduate'}
              </button>

              <button
                type="button"
                className="cancel-graduate-btn"
                onClick={handleCancel}
                disabled={saving}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* SEARCH */}
      <div className="graduates-search">
        <input
          type="search"
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
          placeholder="Search by name, Student ID, department..."
          aria-label="Search graduates"
        />
      </div>

      {/* LOADING */}
      {loading && <p>Loading graduates...</p>}

      {/* EMPTY STATE */}
      {!loading && !error && graduates.length === 0 && (
        <div className="graduates-empty">
          <h3>No Graduates Yet</h3>
          <p>Start by adding your first graduate.</p>
        </div>
      )}

      {/* NO SEARCH RESULTS */}
      {!loading &&
        graduates.length > 0 &&
        filteredGraduates.length === 0 && (
          <div className="graduates-empty">
            <h3>No Matching Graduates</h3>
            <p>Try another name, Student ID, or department.</p>
          </div>
        )}

      {/* GRADUATES TABLE */}
      {!loading && filteredGraduates.length > 0 && (
        <div className="graduates-table-wrapper">
          <table className="graduates-table">
            <thead>
              <tr>
                <th>Full Name</th>
                <th>Student ID</th>
                <th>Department</th>
                <th>Degree</th>
                <th>Graduation Year</th>
                <th>Email</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredGraduates.map((graduate) => (
                <tr key={graduate._id}>
                  <td>{graduate.fullName}</td>
                  <td>{graduate.studentId}</td>
                  <td>{graduate.department}</td>
                  <td>{graduate.degree}</td>
                  <td>{graduate.graduationYear}</td>
                  <td>{graduate.email || '-'}</td>

                  <td>
                    <div className="graduate-action-buttons">
                      <button
                        type="button"
                        className="edit-graduate-btn"
                        onClick={() => handleEdit(graduate)}
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        className="delete-graduate-btn"
                        onClick={() => handleDelete(graduate._id)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

    </div>
  );
};

export default GraduatesManagement;
