
import { useState } from 'react';
import './SettingsManagement.css';

const API_URL = 'http://localhost:5000/api/auth/change-password';
const OFFLINE_MODE_KEY = 'portfolioOfflineMode';

function SettingsManagement() {
  const [formData, setFormData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  // Load saved offline preference
  const [offlineMode, setOfflineMode] = useState(() => {
    try {
      return localStorage.getItem(OFFLINE_MODE_KEY) === 'true';
    } catch {
      return false;
    }
  });

  // Toggle Offline / Online Mode
  const handleOfflineToggle = (event) => {
    const enabled = event.target.checked;

    setError('');
    setMessage('');

    try {
      localStorage.setItem(
        OFFLINE_MODE_KEY,
        String(enabled)
      );

      setOfflineMode(enabled);

      // Notify the public website about the mode change
      window.dispatchEvent(
        new Event('portfolio-offline-mode-change')
      );

      setMessage(
        enabled
          ? 'Offline Mode enabled. Saved website content will be used.'
          : 'Online Mode enabled. The website can load updated content.'
      );
    } catch {
      setError('Could not save your connection preference.');
    }
  };

  // Handle password input changes
  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value
    }));
  };

  // Change admin password
  const handleSubmit = async (event) => {
    event.preventDefault();

    setMessage('');
    setError('');

    if (formData.newPassword !== formData.confirmPassword) {
      setError('New passwords do not match.');
      return;
    }

    if (formData.newPassword.length < 8) {
      setError('New password must be at least 8 characters.');
      return;
    }

    if (formData.currentPassword === formData.newPassword) {
      setError('New password must be different from current password.');
      return;
    }

    try {
      setLoading(true);

      const token = sessionStorage.getItem('adminToken');

      if (!token) {
        throw new Error('Please login again to change your password.');
      }

      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || 'Failed to change password.'
        );
      }

      setMessage(
        data.message || 'Password changed successfully!'
      );

      setFormData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      });
    } catch (err) {
      setError(
        err.message || 'Something went wrong.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="settings-management">
      <h2>Account Settings</h2>
      <p>Manage your portfolio preferences and account security.</p>

      {/* OFFLINE / ONLINE SETTINGS */}
      <div className="settings-card">
        <h3>Website Connection Settings</h3>

        <div className="offline-setting">
          <div className="offline-setting-info">
            <h4>
              {offlineMode ? 'Offline Mode' : 'Online Mode'}
            </h4>

            <p>
              {offlineMode
                ? 'Offline preference is enabled. The website will use saved content when available.'
                : 'Online preference is enabled. The website can load updated content from the server.'}
            </p>

            <span
              className={
                offlineMode ? 'offline-status' : 'online-status'
              }
            >
              {offlineMode ? 'Offline Mode ON' : 'Online Mode ON'}
            </span>
          </div>

          <label className="offline-switch">
            <input
              type="checkbox"
              checked={offlineMode}
              onChange={handleOfflineToggle}
              aria-label="Enable offline mode"
            />

            <span className="offline-slider"></span>
          </label>
        </div>

        <p className="offline-note">
          Note: Offline mode uses previously saved website content.
          New information from the server requires an internet connection.
          This setting does not turn your device's internet connection
          on or off.
        </p>
      </div>

      {/* CHANGE PASSWORD */}
      <div className="settings-card">
        <h3>Change Password</h3>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="currentPassword">
              Current Password
            </label>

            <input
              id="currentPassword"
              type="password"
              name="currentPassword"
              value={formData.currentPassword}
              onChange={handleChange}
              placeholder="Enter current password"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="newPassword">
              New Password
            </label>

            <input
              id="newPassword"
              type="password"
              name="newPassword"
              value={formData.newPassword}
              onChange={handleChange}
              placeholder="Enter new password"
              minLength={8}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="confirmPassword">
              Confirm New Password
            </label>

            <input
              id="confirmPassword"
              type="password"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder="Confirm new password"
              minLength={8}
              required
            />
          </div>

          {error && (
            <p className="error-message" role="alert">
              {error}
            </p>
          )}

          {message && (
            <p className="success-message" role="status">
              {message}
            </p>
          )}

          <button type="submit" disabled={loading}>
            {loading ? 'Updating...' : 'Update Password'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default SettingsManagement;
