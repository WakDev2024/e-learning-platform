import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import apiClient, { getErrorMessage } from '../../api/client';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function ManageLessonsPage() {
  const { id } = useParams();

  const [course, setCourse] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [form, setForm] = useState({ title: '', video_url: '', position: '' });
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    let active = true;

    Promise.all([
      apiClient.get(`/courses/${id}`),
      apiClient.get(`/courses/${id}/lessons`),
    ])
      .then(([courseRes, lessonsRes]) => {
        if (!active) return;
        setCourse(courseRes.data.data);
        setLessons(lessonsRes.data.data || []);
      })
      .catch((err) => {
        if (active) setError(getErrorMessage(err, 'Unable to load lessons.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  function startEdit(lesson) {
    setEditingId(lesson.id);
    setForm({
      title: lesson.title,
      video_url: lesson.video_url,
      position: String(lesson.position),
    });
    setSuccess('');
    setError('');
  }

  function resetForm() {
    setEditingId(null);
    setForm({ title: '', video_url: '', position: '' });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');

    const payload = {
      title: form.title,
      video_url: form.video_url,
      ...(form.position ? { position: Number(form.position) } : {}),
    };

    try {
      if (editingId) {
        const res = await apiClient.put(`/lessons/${editingId}`, payload);
        setLessons((prev) =>
          prev
            .map((item) => (item.id === editingId ? res.data.data : item))
            .sort((a, b) => a.position - b.position)
        );
        setSuccess('Lesson updated.');
      } else {
        const res = await apiClient.post(`/courses/${id}/lessons`, payload);
        setLessons((prev) => [...prev, res.data.data].sort((a, b) => a.position - b.position));
        setSuccess('Lesson added.');
      }
      resetForm();
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to save lesson.'));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(lessonId) {
    if (!window.confirm('Delete this lesson?')) return;
    setError('');
    setSuccess('');
    try {
      await apiClient.delete(`/lessons/${lessonId}`);
      setLessons((prev) => prev.filter((item) => item.id !== lessonId));
      if (editingId === lessonId) resetForm();
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to delete lesson.'));
    }
  }

  if (loading) {
    return (
      <div className="container">
        <LoadingSpinner label="Loading lessons..." />
      </div>
    );
  }

  return (
    <div className="container stack-lg">
      <div>
        <Link to="/teacher" className="muted">
          &larr; Back to Teacher Dashboard
        </Link>
        <h1 className="page-title">Manage Lessons — {course?.title}</h1>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <form className="card stack-md" onSubmit={handleSubmit}>
        <h2 className="card-title">{editingId ? 'Edit Lesson' : 'Add Lesson'}</h2>

        <div className="form-group">
          <label className="form-label" htmlFor="lesson-title">Lesson Title</label>
          <input
            id="lesson-title"
            type="text"
            className="form-input"
            required
            value={form.title}
            onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
            placeholder="e.g. Setting Up Your Environment"
          />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="lesson-video">Video URL</label>
          <input
            id="lesson-video"
            type="url"
            className="form-input"
            required
            value={form.video_url}
            onChange={(e) => setForm((p) => ({ ...p, video_url: e.target.value }))}
            placeholder="https://www.youtube.com/watch?v=... or .mp4 URL"
          />
        </div>

        <div className="form-group" style={{ maxWidth: '180px' }}>
          <label className="form-label" htmlFor="lesson-pos">Order (optional)</label>
          <input
            id="lesson-pos"
            type="number"
            min="1"
            className="form-input"
            value={form.position}
            onChange={(e) => setForm((p) => ({ ...p, position: e.target.value }))}
            placeholder="Auto"
          />
        </div>

        <div className="row-gap">
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving...' : editingId ? 'Update Lesson' : 'Add Lesson'}
          </button>
          {editingId && (
            <button type="button" className="btn btn-secondary" onClick={resetForm}>
              Cancel Edit
            </button>
          )}
        </div>
      </form>

      <div className="table-wrapper">
        <table className="data-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Title</th>
              <th>Video URL</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {lessons.length === 0 ? (
              <tr>
                <td colSpan={4} className="muted">
                  No lessons yet. Add your first lesson above.
                </td>
              </tr>
            ) : (
              lessons.map((lesson) => (
                <tr key={lesson.id}>
                  <td>{lesson.position}</td>
                  <td>{lesson.title}</td>
                  <td className="muted">{lesson.video_url}</td>
                  <td>
                    <div className="row-gap">
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => startEdit(lesson)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => handleDelete(lesson.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
