
import { useEffect, useState } from 'react';
import './MessagesManagement.css';

const API_URL = 'http://localhost:5000/api';
const MESSAGES_PER_PAGE = 5;

function MessagesManagement() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [deletingId, setDeletingId] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);

  // ================= FETCH MESSAGES =================

  useEffect(() => {
    const fetchMessages = async () => {
      try {
        const token = sessionStorage.getItem('adminToken');

        const response = await fetch(`${API_URL}/messages`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || 'Failed to load messages.');
        }

        if (result.success) {
          setMessages(result.data || []);
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchMessages();
  }, []);

  // ================= MARK MESSAGE AS READ =================

  const handleMarkAsRead = async (messageId) => {
    try {
      const token = sessionStorage.getItem('adminToken');

      const response = await fetch(
        `${API_URL}/messages/${messageId}/read`,
        {
          method: 'PATCH',
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || 'Failed to mark message as read.'
        );
      }

      setMessages((previousMessages) =>
        previousMessages.map((message) =>
          message._id === messageId
            ? { ...message, isRead: true }
            : message
        )
      );

      setSelectedMessage((previousMessage) =>
        previousMessage?._id === messageId
          ? { ...previousMessage, isRead: true }
          : previousMessage
      );

    } catch (err) {
      console.error('Mark as read error:', err);
      alert(err.message);
    }
  };

  // ================= DELETE MESSAGE =================

  const handleDeleteMessage = async (messageId) => {
    const confirmed = window.confirm(
      'Are you sure you want to permanently delete this message?'
    );

    if (!confirmed) return;

    try {
      setDeletingId(messageId);

      const token = sessionStorage.getItem('adminToken');

      const response = await fetch(
        `${API_URL}/messages/${messageId}`,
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
          result.message || 'Failed to delete message.'
        );
      }

      setMessages((previousMessages) =>
        previousMessages.filter(
          (message) => message._id !== messageId
        )
      );

      setSelectedMessage((previousMessage) =>
        previousMessage?._id === messageId
          ? null
          : previousMessage
      );

      alert('Message deleted successfully.');

    } catch (err) {
      console.error('Delete message error:', err);
      alert(err.message);
    } finally {
      setDeletingId(null);
    }
  };

  // ================= SEARCH AND FILTER =================

  const filteredMessages = messages.filter((message) => {
    const search = searchTerm.toLowerCase().trim();

    const matchesSearch =
      message.name?.toLowerCase().includes(search) ||
      message.email?.toLowerCase().includes(search) ||
      message.subject?.toLowerCase().includes(search);

    const matchesStatus =
      filterStatus === 'all' ||
      (filterStatus === 'read' && message.isRead) ||
      (filterStatus === 'unread' && !message.isRead);

    return matchesSearch && matchesStatus;
  });

  // ================= MESSAGE COUNTS =================

  const unreadCount = messages.filter(
    (message) => !message.isRead
  ).length;

  const readCount = messages.filter(
    (message) => message.isRead
  ).length;

  // ================= PAGINATION =================

  const totalPages = Math.ceil(
    filteredMessages.length / MESSAGES_PER_PAGE
  );

  const safeCurrentPage = Math.min(
    currentPage,
    Math.max(totalPages, 1)
  );

  const startIndex =
    (safeCurrentPage - 1) * MESSAGES_PER_PAGE;

  const currentMessages = filteredMessages.slice(
    startIndex,
    startIndex + MESSAGES_PER_PAGE
  );

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  // ================= SEARCH CHANGE =================

  const handleSearchChange = (event) => {
    setSearchTerm(event.target.value);
    setCurrentPage(1);
  };

  // ================= FILTER CHANGE =================

  const handleFilterChange = (status) => {
    setFilterStatus(status);
    setCurrentPage(1);
  };

  // ================= LOADING =================

  if (loading) {
    return <p>Loading messages...</p>;
  }

  // ================= ERROR =================

  if (error) {
    return <p>{error}</p>;
  }

  // ================= RENDER =================

  return (
    <div className="messages-management">

      <h2>Messages Management</h2>

      <p>
        Manage messages sent through your contact form.
      </p>

      {/* SEARCH */}

      <div className="messages-search">
        <input
          type="text"
          placeholder="Search by name, email or subject..."
          value={searchTerm}
          onChange={handleSearchChange}
        />
      </div>

      {/* MESSAGE FILTERS */}

      <div className="message-filter">

        <button
          type="button"
          onClick={() => handleFilterChange('all')}
          className={filterStatus === 'all' ? 'active' : ''}
        >
          All Messages ({messages.length})
        </button>

        <button
          type="button"
          onClick={() => handleFilterChange('unread')}
          className={filterStatus === 'unread' ? 'active' : ''}
        >
          Unread ({unreadCount})
        </button>

        <button
          type="button"
          onClick={() => handleFilterChange('read')}
          className={filterStatus === 'read' ? 'active' : ''}
        >
          Read ({readCount})
        </button>

      </div>

      {/* MESSAGE COUNT */}

      <p>
        Total Messages: <strong>{messages.length}</strong>
        {' | '}
        Displayed Messages:{' '}
        <strong>{filteredMessages.length}</strong>
      </p>

      {/* MESSAGES LIST */}

      {filteredMessages.length === 0 ? (
        <p>
          {messages.length === 0
            ? 'No messages found.'
            : 'No matching messages found.'}
        </p>
      ) : (
        <>

          <div className="messages-list">

            {currentMessages.map((message) => (
              <div
                className="message-card"
                key={message._id}
              >

                <h3>{message.subject}</h3>

                <p>
                  <strong>From:</strong> {message.name}
                </p>

                <p>
                  <strong>Email:</strong> {message.email}
                </p>

                <p>
                  <strong>Date:</strong>{' '}
                  {new Date(
                    message.createdAt
                  ).toLocaleString()}
                </p>

                <p>
                  <strong>Status:</strong>{' '}
                  <span
                    className={
                      message.isRead
                        ? 'read-status'
                        : 'unread-status'
                    }
                  >
                    {message.isRead ? 'Read' : 'Unread'}
                  </span>
                </p>

                <div className="message-actions">

                  <button
                    type="button"
                    onClick={() => setSelectedMessage(message)}
                  >
                    Open Message
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      handleDeleteMessage(message._id)
                    }
                    disabled={deletingId === message._id}
                  >
                    {deletingId === message._id
                      ? 'Deleting...'
                      : 'Delete'}
                  </button>

                </div>

              </div>
            ))}

          </div>

          {/* PAGINATION */}

          {totalPages > 1 && (
            <div className="messages-pagination">

              <button
                type="button"
                onClick={() =>
                  handlePageChange(safeCurrentPage - 1)
                }
                disabled={safeCurrentPage === 1}
              >
                Previous
              </button>

              {Array.from(
                { length: totalPages },
                (_, index) => index + 1
              ).map((page) => (
                <button
                  type="button"
                  key={page}
                  onClick={() => handlePageChange(page)}
                  className={
                    safeCurrentPage === page
                      ? 'active'
                      : ''
                  }
                >
                  {page}
                </button>
              ))}

              <button
                type="button"
                onClick={() =>
                  handlePageChange(safeCurrentPage + 1)
                }
                disabled={safeCurrentPage === totalPages}
              >
                Next
              </button>

            </div>
          )}

          {/* PAGINATION INFO */}

          <p className="pagination-info">
            Showing {startIndex + 1}–
            {Math.min(
              startIndex + MESSAGES_PER_PAGE,
              filteredMessages.length
            )}{' '}
            of {filteredMessages.length} messages
          </p>

        </>
      )}

      {/* MESSAGE MODAL */}

      {selectedMessage && (
        <div
          className="message-modal"
          onClick={() => setSelectedMessage(null)}
        >

          <div
            className="message-modal-content"
            onClick={(event) => event.stopPropagation()}
          >

            <button
              type="button"
              onClick={() => setSelectedMessage(null)}
            >
              Close
            </button>

            <h2>{selectedMessage.subject}</h2>

            <p>
              <strong>From:</strong>{' '}
              {selectedMessage.name}
            </p>

            <p>
              <strong>Email:</strong>{' '}
              {selectedMessage.email}
            </p>

            <p>
              <strong>Date:</strong>{' '}
              {new Date(
                selectedMessage.createdAt
              ).toLocaleString()}
            </p>

            <h3>Full Message</h3>

            <p className="full-message">
              {selectedMessage.message}
            </p>

            <p>
              <strong>Message Status:</strong>{' '}
              {selectedMessage.isRead ? 'Read' : 'Unread'}
            </p>

            {!selectedMessage.isRead && (
              <button
                type="button"
                onClick={() =>
                  handleMarkAsRead(selectedMessage._id)
                }
              >
                Mark as Read
              </button>
            )}

            <button
              type="button"
              onClick={() => setSelectedMessage(null)}
            >
              Close Message
            </button>

          </div>

        </div>
      )}

    </div>
  );
}

export default MessagesManagement;
