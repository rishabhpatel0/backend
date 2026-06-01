import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { notesApi } from '../api/client.js';
import Alert from '../components/Alert.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const emptyForm = { title: '', content: '' };

const Dashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [notes, setNotes] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchNotes = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await notesApi.getAll();
      setNotes(data.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNotes();
  }, [fetchNotes]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
  };

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    setSuccess('');
    try {
      if (editingId) {
        await notesApi.update(editingId, form);
        setSuccess('Note updated successfully');
      } else {
        await notesApi.create(form);
        setSuccess('Note created successfully');
      }
      resetForm();
      await fetchNotes();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (note) => {
    setEditingId(note._id);
    setForm({ title: note.title, content: note.content });
    setError('');
    setSuccess('');
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this note?')) return;
    setError('');
    setSuccess('');
    try {
      await notesApi.delete(id);
      setSuccess('Note deleted successfully');
      if (editingId === id) resetForm();
      await fetchNotes();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div>
          <h1>My Notes</h1>
          <p className="user-info">
            {user?.name} ({user?.email}) · <span className="role-badge">{user?.role}</span>
          </p>
        </div>
        <button type="button" className="btn btn-secondary" onClick={handleLogout}>
          Logout
        </button>
      </header>

      <main className="dashboard-main">
        <Alert type="error" message={error} onClose={() => setError('')} />
        <Alert type="success" message={success} onClose={() => setSuccess('')} />

        <section className="note-form-section">
          <h2>{editingId ? 'Edit Note' : 'Create Note'}</h2>
          <form onSubmit={handleSubmit} className="note-form">
            <label htmlFor="title">Title</label>
            <input
              id="title"
              name="title"
              value={form.title}
              onChange={handleChange}
              required
              maxLength={200}
            />
            <label htmlFor="content">Content</label>
            <textarea
              id="content"
              name="content"
              value={form.content}
              onChange={handleChange}
              required
              rows={4}
              maxLength={5000}
            />
            <div className="form-actions">
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? 'Saving...' : editingId ? 'Update Note' : 'Add Note'}
              </button>
              {editingId && (
                <button type="button" className="btn btn-secondary" onClick={resetForm}>
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>

        <section className="notes-list-section">
          <h2>
            {user?.role === 'admin' ? 'All Notes' : 'Your Notes'}
            {!loading && ` (${notes.length})`}
          </h2>
          {loading ? (
            <p className="loading-text">Loading notes...</p>
          ) : notes.length === 0 ? (
            <p className="empty-state">No notes yet. Create your first note above.</p>
          ) : (
            <ul className="notes-list">
              {notes.map((note) => (
                <li key={note._id} className="note-card">
                  <div className="note-card-header">
                    <h3>{note.title}</h3>
                    {user?.role === 'admin' && note.user && (
                      <span className="note-owner">by {note.user.name}</span>
                    )}
                  </div>
                  <p className="note-content">{note.content}</p>
                  <p className="note-meta">
                    Updated {new Date(note.updatedAt).toLocaleString()}
                  </p>
                  <div className="note-actions">
                    <button
                      type="button"
                      className="btn btn-small"
                      onClick={() => handleEdit(note)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="btn btn-small btn-danger"
                      onClick={() => handleDelete(note._id)}
                    >
                      Delete
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </div>
  );
};

export default Dashboard;
