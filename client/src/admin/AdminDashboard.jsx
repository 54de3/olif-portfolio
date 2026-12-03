
import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import './AdminDashboard.css';

import ProfileManagement from './ProfileManagement';
import MessagesManagement from './MessagesManagement';
import ProjectsManagement from './ProjectsManagement';
import SkillsManagement from './SkillsManagement';
import ExperienceManagement from './ExperienceManagement';
import EducationManagement from './EducationManagement';
import GraduatesManagement from './GraduatesManagement';
import DocumentsManagement from './DocumentsManagement';
import SettingsManagement from './SettingsManagement';

const API_URL = 'http://localhost:5000/api';

// ================= MENU ITEMS =================

const menuItems = [
  { id: 'overview', label: 'Dashboard', icon: '📊' },
  { id: 'profile', label: 'Profile Management', icon: '👤' },
  { id: 'projects', label: 'Projects Management', icon: '📁' },
  { id: 'skills', label: 'Skills Management', icon: '💻' },
  { id: 'experience', label: 'Experience Management', icon: '💼' },
  { id: 'education', label: 'Education Management', icon: '🎓' },
  { id: 'graduates', label: 'Graduates Management', icon: '👥' },
  { id: 'documents', label: 'Documents Management', icon: '📄' },
  { id: 'messages', label: 'Messages Management', icon: '✉️' },
  { id: 'settings', label: 'Admin Settings', icon: '⚙️' }
];

// ================= PROFILE AVATAR =================

function ProfileAvatar({ image }) {
  return (
    <div className="admin-avatar">
      {image ? (
        <img
          src={image}
          alt="Profile"
          className="admin-avatar-image"
        />
      ) : (
        'OT'
      )}
    </div>
  );
}

// ================= ADMIN DASHBOARD =================

function AdminDashboard() {
  const [activePage, setActivePage] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [showNotifications, setShowNotifications] = useState(false);

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notificationLoading, setNotificationLoading] = useState(true);

  const [profileImage, setProfileImage] = useState(
    () => localStorage.getItem('profileImage') || ''
  );

  const [stats, setStats] = useState({
    totalProjects: 0,
    totalSkills: 0,
    totalExperience: 0,
    totalMessages: 0
  });

  const fileInputRef = useRef(null);
  const navigate = useNavigate();

  // ================= FETCH NOTIFICATIONS =================

  const fetchNotifications = useCallback(async () => {
    try {
      const token = sessionStorage.getItem('adminToken');

      if (!token) {
        setNotificationLoading(false);
        return;
      }

      const response = await fetch(`${API_URL}/notifications`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (response.status === 401 || response.status === 403) {
        sessionStorage.removeItem('adminToken');
        navigate('/admin/login', { replace: true });
        return;
      }

      if (!response.ok) {
        throw new Error('Failed to fetch notifications.');
      }

      const result = await response.json();

      if (result.success) {
        const notificationList = result.data || [];

        setNotifications(notificationList);

        setUnreadCount(
          notificationList.filter(
            notification => !notification.isRead
          ).length
        );
      }
    } catch (error) {
      console.error('Notification error:', error);
    } finally {
      setNotificationLoading(false);
    }
  }, [navigate]);

  // ================= FETCH STATISTICS =================

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const token = sessionStorage.getItem('adminToken');

        if (!token) {
          navigate('/admin/login', { replace: true });
          return;
        }

        const response = await fetch(`${API_URL}/dashboard/stats`, {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        if (response.status === 401 || response.status === 403) {
          sessionStorage.removeItem('adminToken');
          navigate('/admin/login', { replace: true });
          return;
        }

        if (!response.ok) {
          throw new Error('Failed to fetch dashboard statistics.');
        }

        const result = await response.json();

        if (result.success) {
          setStats(result.data);
        }
      } catch (error) {
        console.error(
          'Failed to fetch dashboard statistics:',
          error
        );
      }
    };

    fetchStats();
  }, [navigate]);

  // ================= AUTO REFRESH NOTIFICATIONS =================

  useEffect(() => {
    let isMounted = true;

    const loadNotifications = async () => {
      if (isMounted) {
        await fetchNotifications();
      }
    };

    loadNotifications();

    const intervalId = setInterval(() => {
      loadNotifications();
    }, 15000);

    return () => {
      isMounted = false;
      clearInterval(intervalId);
    };
  }, [fetchNotifications]);

  // ================= MARK NOTIFICATION AS READ =================

  const handleMarkAsRead = async notificationId => {
    try {
      const token = sessionStorage.getItem('adminToken');

      if (!token) {
        navigate('/admin/login', { replace: true });
        return;
      }

      const response = await fetch(
        `${API_URL}/notifications/${notificationId}/read`,
        {
          method: 'PATCH',
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      if (!response.ok) {
        throw new Error('Failed to update notification.');
      }

      setNotifications(previousNotifications =>
        previousNotifications.map(notification =>
          notification._id === notificationId
            ? { ...notification, isRead: true }
            : notification
        )
      );

      setUnreadCount(previousCount =>
        Math.max(0, previousCount - 1)
      );
    } catch (error) {
      console.error('Mark notification as read error:', error);
    }
  };

  // ================= UPLOAD PROFILE IMAGE =================

  const handleImageUpload = e => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Please select a valid image.');
      e.target.value = '';
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert('Image size must be less than 5 MB.');
      e.target.value = '';
      return;
    }

    const reader = new FileReader();

    reader.onloadend = () => {
      try {
        const imageUrl = reader.result;

        localStorage.setItem('profileImage', imageUrl);
        setProfileImage(imageUrl);
      } catch (error) {
        console.error('Image upload error:', error);
        alert('Unable to save image. Please choose a smaller image.');
      }
    };

    reader.onerror = () => {
      alert('Failed to read the selected image.');
    };

    reader.readAsDataURL(file);
    e.target.value = '';
  };

  // ================= LOGOUT =================

  const handleLogout = () => {
    sessionStorage.removeItem('adminToken');
    navigate('/admin/login', { replace: true });
  };

  const currentPage = menuItems.find(
    item => item.id === activePage
  );

  // ================= RENDER =================

  return (
    <div className="admin-dashboard">

      {/* SIDEBAR */}

      <aside
        className={`admin-sidebar ${
          sidebarOpen ? '' : 'closed'
        }`}
      >
        <div className="admin-logo">
          <h2>
            OLIF<span>ADMIN</span>
          </h2>

          <button
            type="button"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            ☰
          </button>
        </div>

        <div className="admin-profile">
          <ProfileAvatar image={profileImage} />

          <div>
            <h3>Olif Terecha</h3>
            <p>Administrator</p>
          </div>
        </div>

        <nav className="admin-menu">
          <p className="menu-heading">MAIN MENU</p>

          {menuItems.map(item => (
            <button
              key={item.id}
              type="button"
              className={`menu-item ${
                activePage === item.id ? 'active' : ''
              }`}
              onClick={() => setActivePage(item.id)}
            >
              <span>{item.icon}</span>
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <button
          type="button"
          className="admin-logout"
          onClick={handleLogout}
        >
          🚪 Logout
        </button>
      </aside>

      {/* MAIN CONTENT */}

      <main className="admin-main">

        <header className="admin-header">

          <div>
            <h2>{currentPage?.label}</h2>
            <p>
              Welcome to your portfolio administration panel.
            </p>
          </div>

          <div className="admin-header-user">

            {/* NOTIFICATION BELL */}

            <div className="notification-wrapper">

              <button
                type="button"
                className="notification-button"
                onClick={() => {
                  const nextState = !showNotifications;

                  setShowNotifications(nextState);

                  if (nextState) {
                    setNotificationLoading(true);
                    fetchNotifications();
                  }
                }}
                aria-label="Notifications"
                title="Notifications"
              >
                🔔

                {unreadCount > 0 && (
                  <span className="notification-badge">
                    {unreadCount > 99 ? '99+' : unreadCount}
                  </span>
                )}
              </button>

              {showNotifications && (
                <div className="notification-dropdown">

                  <div className="notification-header">
                    <h3>Notifications</h3>
                    <span>{unreadCount} unread</span>
                  </div>

                  {notificationLoading ? (
                    <p className="no-notifications">
                      Loading notifications...
                    </p>
                  ) : notifications.length === 0 ? (
                    <p className="no-notifications">
                      No notifications yet.
                    </p>
                  ) : (
                    <div className="notification-list">

                      {notifications.map(notification => (
                        <div
                          key={notification._id}
                          className={`notification-item ${
                            notification.isRead ? 'read' : 'unread'
                          }`}
                        >
                          <div className="notification-details">
                            <strong>{notification.title}</strong>

                            <p>{notification.message}</p>

                            <small>
                              {new Date(
                                notification.createdAt
                              ).toLocaleString()}
                            </small>
                          </div>

                          {!notification.isRead && (
                            <button
                              type="button"
                              className="mark-read-button"
                              onClick={() =>
                                handleMarkAsRead(notification._id)
                              }
                            >
                              Mark as read
                            </button>
                          )}
                        </div>
                      ))}

                    </div>
                  )}

                </div>
              )}

            </div>

            {/* PROFILE AVATAR AND CAMERA */}

            <div className="avatar-upload-wrapper">

              <ProfileAvatar image={profileImage} />

              <button
                type="button"
                className="avatar-camera-button"
                title="Upload profile photo"
                aria-label="Upload profile photo"
                onClick={() => fileInputRef.current?.click()}
              >
                📷
              </button>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                hidden
                onChange={handleImageUpload}
              />

            </div>

          </div>
        </header>

        {/* PAGE CONTENT */}

        <section className="admin-content">

          {activePage === 'overview' ? (

            <>
              <h2>Dashboard Overview</h2>

              <div className="dashboard-cards">

                <div className="dashboard-card blue">
                  <span>📁</span>
                  <h3>Total Projects</h3>
                  <h1>{stats.totalProjects}</h1>
                </div>

                <div className="dashboard-card green">
                  <span>💻</span>
                  <h3>Total Skills</h3>
                  <h1>{stats.totalSkills}</h1>
                </div>

                <div className="dashboard-card purple">
                  <span>💼</span>
                  <h3>Total Experience</h3>
                  <h1>{stats.totalExperience}</h1>
                </div>

                <div className="dashboard-card orange">
                  <span>✉️</span>
                  <h3>Total Messages</h3>
                  <h1>{stats.totalMessages}</h1>
                </div>

              </div>

              <div className="dashboard-welcome">
                <h2>Welcome, Olif!</h2>
                <p>
                  Manage your portfolio content from one place.
                  Select a feature from the sidebar to get started.
                </p>
              </div>
            </>

          ) : activePage === 'profile' ? (

            <ProfileManagement />

          ) : activePage === 'projects' ? (

            <ProjectsManagement />

          ) : activePage === 'skills' ? (

            <SkillsManagement />

          ) : activePage === 'experience' ? (

            <ExperienceManagement />

          ) : activePage === 'education' ? (

            <EducationManagement />

          ) : activePage === 'graduates' ? (

            <GraduatesManagement />

          ) : activePage === 'documents' ? (

            <DocumentsManagement />

          ) : activePage === 'messages' ? (

            <MessagesManagement />

          ) : activePage === 'settings' ? (

            <SettingsManagement />

          ) : (

            <div className="admin-placeholder">
              <h2>{currentPage?.label}</h2>
              <p>
                This section will be implemented step by step.
              </p>
            </div>

          )}

        </section>
      </main>
    </div>
  );
}

export default AdminDashboard;
