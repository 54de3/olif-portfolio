
import { useEffect, useState } from 'react';
import './DocumentsManagement.css';

const API_URL = 'http://localhost:5000/api/documents';

function DocumentsManagement() {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [uploading, setUploading] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'Academic'
  });

  const [selectedFile, setSelectedFile] = useState(null);

  // GET ADMIN TOKEN
  const getToken = () => sessionStorage.getItem('adminToken');

  // FETCH DOCUMENTS
  const fetchDocuments = async () => {
    try {
      const response = await fetch(API_URL, {
        headers: {
          Authorization: `Bearer ${getToken()}`
        }
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || 'Failed to load documents.'
        );
      }

      setDocuments(result.data || []);
      setError('');
    } catch (err) {
      setError(err.message || 'Failed to load documents.');
    } finally {
      setLoading(false);
    }
  };

  // LOAD DOCUMENTS
  useEffect(() => {
    let ignore = false;

    const loadDocuments = async () => {
      try {
        const response = await fetch(API_URL, {
          headers: {
            Authorization: `Bearer ${sessionStorage.getItem('adminToken')}`
          }
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result.message || 'Failed to load documents.'
          );
        }

        if (!ignore) {
          setDocuments(result.data || []);
          setError('');
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message || 'Failed to load documents.');
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    loadDocuments();

    return () => {
      ignore = true;
    };
  }, []);

  // HANDLE INPUT
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  // UPLOAD DOCUMENT
  const handleUpload = async (e) => {
    e.preventDefault();

    if (!selectedFile) {
      setError('Please select a document.');
      return;
    }

    if (selectedFile.size > 10 * 1024 * 1024) {
      setError('File size must not exceed 10 MB.');
      return;
    }

    const data = new FormData();

    data.append('title', formData.title);
    data.append('description', formData.description);
    data.append('category', formData.category);
    data.append('document', selectedFile);

    try {
      setUploading(true);
      setError('');
      setSuccess('');

      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${getToken()}`
        },
        body: data
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || 'Document upload failed.'
        );
      }

      setSuccess('Document uploaded successfully!');

      setFormData({
        title: '',
        description: '',
        category: 'Academic'
      });

      setSelectedFile(null);

      e.target.reset();

      await fetchDocuments();
    } catch (err) {
      setError(err.message || 'Document upload failed.');
    } finally {
      setUploading(false);
    }
  };

  // DELETE DOCUMENT
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this document?'
    );

    if (!confirmed) return;

    try {
      setError('');
      setSuccess('');

      const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${getToken()}`
        }
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || 'Delete failed.'
        );
      }

      setSuccess('Document deleted successfully!');

      await fetchDocuments();
    } catch (err) {
      setError(err.message || 'Delete failed.');
    }
  };

  // RENDER
  return (
    <div className="documents-management">

      <div className="documents-heading">
        <h2>Documents Management</h2>
        <p>Upload and manage your portfolio documents.</p>
      </div>

      {error && (
        <p className="error-message">{error}</p>
      )}

      {success && (
        <p className="success-message">{success}</p>
      )}

      {/* UPLOAD FORM */}
      <div className="document-form-card">
        <h3>Upload New Document</h3>

        <form onSubmit={handleUpload}>

          <div className="document-form-group">
            <label>Document Title</label>

            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="Enter document title"
              required
            />
          </div>

          <div className="document-form-group">
            <label>Description</label>

            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Enter document description"
              rows="3"
            />
          </div>

          <div className="document-form-group">
            <label>Category</label>

            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
              required
            >
              <option value="Academic">Academic</option>
              <option value="Certificate">Certificate</option>
              <option value="Research">Research</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div className="document-form-group">
            <label>Select Document</label>

            <input
              type="file"
              accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt"
              onChange={(e) => {
                setSelectedFile(
                  e.target.files?.[0] || null
                );
              }}
              required
            />

            <small>Maximum file size: 10 MB</small>
          </div>

          <button type="submit" disabled={uploading}>
            {uploading ? 'Uploading...' : 'Upload Document'}
          </button>

        </form>
      </div>

      {/* DOCUMENT LIST */}
      <div className="documents-list-card">

        <h3>
          Uploaded Documents ({documents.length})
        </h3>

        {loading ? (
          <p>Loading documents...</p>
        ) : documents.length === 0 ? (
          <p>No documents uploaded yet.</p>
        ) : (
          <div className="documents-list">

            {documents.map((document) => (
              <div
                className="document-item"
                key={document._id}
              >

                <div>
                  <h4>{document.title}</h4>
                  <p>{document.category}</p>
                  <small>{document.fileName}</small>
                </div>

                <button
                  type="button"
                  onClick={() => handleDelete(document._id)}
                >
                  Delete
                </button>

              </div>
            ))}

          </div>
        )}

      </div>

    </div>
  );
}

export default DocumentsManagement;
