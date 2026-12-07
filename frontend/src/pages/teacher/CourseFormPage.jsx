import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import apiClient, { getErrorMessage } from '../../api/client';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function CourseFormPage() {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: '',
    category: '',
    price: '0',
    description: '',
  });
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(isEditing);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    apiClient
      .get('/categories')
      .then((res) => setCategories(res.data.data || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!isEditing) return;

    apiClient
      .get(`/courses/${id}`)
      .then((res) => {
        const course = res.data.data;
        setForm({
          title: course.title || '',
          category: course.category || '',
          price: String(course.price ?? 0),
          description: course.description || '',
        });
      })
      .catch((err) => setError(getErrorMessage(err, 'Unable to load course.')))
      .finally(() => setLoading(false));
  }, [id, isEditing]);

  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    const payload = {
      ...form,
      price: Number(form.price),
    };

    try {
      if (isEditing) {
        await apiClient.put(`/courses/${id}`, payload);
      } else {
        await apiClient.post('/courses', payload);
      }
      navigate('/teacher');
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to save course.'));
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="container">
        <LoadingSpinner label="Loading course form..." />
      </div>
    );
  }

  return (
    <div className="container stack-lg" style={{ maxWidth: '680px' }}>
      <div>
        <Link to="/teacher" className="muted">
          &larr; Back to Teacher Dashboard
        </Link>
        <h1 className="page-title">{isEditing ? 'Edit Course' : 'Create New Course'}</h1>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <form className="card stack-md" onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label" htmlFor="course-title">Course Title</label>
          <input
            id="course-title"
            name="title"
            type="text"
            className="form-input"
            required
            value={form.title}
            onChange={handleChange}
            placeholder="e.g. Introduction to Databases"
          />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="course-category">Category</label>
          <input
            id="course-category"
            name="category"
            type="text"
            list="category-options"
            className="form-input"
            required
            value={form.category}
            onChange={handleChange}
            placeholder="e.g. Web Development, Data Science, Design"
          />
          <datalist id="category-options">
            {categories.map((cat) => (
              <option key={cat.id} value={cat.name} />
            ))}
          </datalist>
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="course-price">Price (USD)</label>
          <input
            id="course-price"
            name="price"
            type="number"
            min="0"
            step="0.01"
            className="form-input"
            required
            value={form.price}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="course-description">Description</label>
          <textarea
            id="course-description"
            name="description"
            className="form-textarea"
            value={form.description}
            onChange={handleChange}
            placeholder="Describe what students will learn..."
          />
        </div>

        <div className="row-gap">
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Saving...' : isEditing ? 'Save Changes' : 'Create Course'}
          </button>
          <Link to="/teacher" className="btn btn-secondary">
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
