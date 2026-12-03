
import { useState, useEffect } from 'react';
import './ProfileManagement.css';

function ProfileManagement() {
  const [profile, setProfile] = useState({
    fullName: 'Olif Terecha',
    title: 'Frontend Developer | React Developer',
    email: '',
    phone: '',
    location: 'Ethiopia',
    about: ''
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');

  const API_URL = 'http://localhost:5000/api/profile';

  // ================= LOAD PROFILE =================

  useEffect(() => {
    const fetchProfile = async () => {
      const token = sessionStorage.getItem('adminToken');

      if (!token) {
        setMessage('Please login as admin first.');
        setMessageType('error');
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(API_URL, {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        const result = await response.json();

        if (response.ok && result.success) {
          setProfile({
            fullName: result.data.fullName || '',
            title: result.data.title || '',
            email: result.data.email || '',
            phone: result.data.phone || '',
            location: result.data.location || '',
            about: result.data.about || ''
          });
        } else if (response.status === 404) {
          setMessage('No profile found. You can create one below.');
          setMessageType('info');
        } else {
          setMessage(result.message || 'Failed to load profile.');
          setMessageType('error');
        }
      } catch (error) {
        console.error('Error fetching profile:', error);
        setMessage('Cannot connect to the backend server.');
        setMessageType('error');
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  // ================= HANDLE INPUT CHANGES =================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setProfile((previousProfile) => ({
      ...previousProfile,
      [name]: value
    }));
  };

  // ================= SAVE PROFILE =================

  const handleSubmit = async (e) => {
    e.preventDefault();

    const token = sessionStorage.getItem('adminToken');

    if (!token) {
      setMessage('Please login as admin first.');
      setMessageType('error');
      return;
    }

    setSaving(true);
    setMessage('');

    try {
      const response = await fetch(API_URL, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(profile)
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || 'Failed to save profile.'
        );
      }

      setProfile({
        fullName: result.data.fullName || '',
        title: result.data.title || '',
        email: result.data.email || '',
        phone: result.data.phone || '',
        location: result.data.location || '',
        about: result.data.about || ''
      });

      setMessage('Profile saved successfully!');
      setMessageType('success');

    } catch (error) {
      console.error('Error saving profile:', error);
      setMessage(error.message || 'Something went wrong.');
      setMessageType('error');

    } finally {
      setSaving(false);
    }
  };

  // ================= LOADING =================

  if (loading) {
    return (
      <div className="profile-management">
        <p>Loading profile...</p>
      </div>
    );
  }

  // ================= UI =================

  return (
    <div className="profile-management">

      <h2>Profile Management</h2>

      <p>Manage your personal and professional information.</p>

      {message && (
        <p
          role="status"
          style={{
            color:
              messageType === 'success'
                ? 'green'
                : messageType === 'error'
                  ? 'red'
                  : '#64748b',
            fontWeight: '600'
          }}
        >
          {message}
        </p>
      )}

      <form onSubmit={handleSubmit}>

        <label htmlFor="fullName">Full Name</label>
        <input
          id="fullName"
          type="text"
          name="fullName"
          value={profile.fullName}
          onChange={handleChange}
          required
        />

        <label htmlFor="title">Professional Title</label>
        <input
          id="title"
          type="text"
          name="title"
          value={profile.title}
          onChange={handleChange}
          required
        />

        <label htmlFor="email">Email Address</label>
        <input
          id="email"
          type="email"
          name="email"
          value={profile.email}
          onChange={handleChange}
        />

        <label htmlFor="phone">Phone Number</label>
        <input
          id="phone"
          type="text"
          name="phone"
          value={profile.phone}
          onChange={handleChange}
        />

        <label htmlFor="location">Location</label>
        <input
          id="location"
          type="text"
          name="location"
          value={profile.location}
          onChange={handleChange}
        />

        <label htmlFor="about">About Me</label>
        <textarea
          id="about"
          name="about"
          value={profile.about}
          onChange={handleChange}
          rows="5"
        />

        <button type="submit" disabled={saving}>
          {saving ? 'Saving...' : 'Save Profile'}
        </button>

      </form>

    </div>
  );
}

export default ProfileManagement;
