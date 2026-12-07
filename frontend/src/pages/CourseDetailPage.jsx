import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import apiClient, { getErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';

export default function CourseDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);
  const [addingToCart, setAddingToCart] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    apiClient
      .get(`/courses/${id}`)
      .then((res) => setCourse(res.data.data))
      .catch((err) => setError(getErrorMessage(err, 'Unable to load course details.')))
      .finally(() => setLoading(false));
  }, [id, user?.id]);

  async function handleEnroll() {
    setEnrolling(true);
    setError('');
    setSuccess('');
    try {
      const res = await apiClient.post(`/courses/${id}/enroll`);
      const payment = res.data.data?.payment;
      setSuccess(
        payment
          ? `Enrolled successfully! Mock payment of $${Number(payment.amount).toFixed(2)} completed.`
          : 'Enrolled in free course successfully!'
      );
      setCourse((prev) => (prev ? { ...prev, is_enrolled: true, in_cart: false } : prev));
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to enroll in course.'));
    } finally {
      setEnrolling(false);
    }
  }

  async function handleAddToCart() {
    setAddingToCart(true);
    setError('');
    setSuccess('');
    try {
      await apiClient.post('/cart', { course_id: course.id });
      setCourse((prev) => (prev ? { ...prev, in_cart: true } : prev));
      setSuccess('Course added to your cart.');
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to add course to cart.'));
    } finally {
      setAddingToCart(false);
    }
  }

  if (loading) {
    return (
      <div className="container">
        <LoadingSpinner label="Loading course..." />
      </div>
    );
  }

  if (error && !course) {
    return (
      <div className="container">
        <div className="alert alert-error">{error}</div>
      </div>
    );
  }

  if (!course) return null;

  const isFree = Number(course.price) === 0;
  const isOwner = user?.role === 'teacher' && user.id === course.teacher_id;

  return (
    <div className="container stack-lg">
      <div>
        <Link to="/" className="muted">
          &larr; Back to Course Catalogue
        </Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="card course-detail-card stack-md">
        <div className="row-between">
          <span className="badge badge-primary">{course.category}</span>
          <span className="price-tag">{isFree ? 'Free' : `$${Number(course.price).toFixed(2)}`}</span>
        </div>

        <h1 className="page-title">{course.title}</h1>

        <p>{course.description || 'No description provided for this course.'}</p>

        <div className="row-gap muted">
          <span>Instructor: <strong>{course.teacher?.name || 'Unknown'}</strong></span>
          <span>·</span>
          <span>{course.lessons_count ?? 0} lessons</span>
          <span>·</span>
          <span>{course.quizzes_count ?? 0} quizzes</span>
        </div>

        <div className="row-gap">
          {!user && (
            <button type="button" className="btn btn-primary" onClick={() => navigate('/login')}>
              Login to Enroll
            </button>
          )}

          {user?.role === 'student' && !course.is_enrolled && (
            <>
              <button
                type="button"
                className="btn btn-primary"
                disabled={enrolling}
                onClick={handleEnroll}
              >
                {enrolling
                  ? 'Processing...'
                  : isFree
                    ? 'Enroll for Free'
                    : `Enroll & Pay $${Number(course.price).toFixed(2)}`}
              </button>

              {course.in_cart ? (
                <Link to="/cart" className="btn btn-secondary">
                  In Cart — Go to Checkout
                </Link>
              ) : (
                <button
                  type="button"
                  className="btn btn-secondary"
                  disabled={addingToCart}
                  onClick={handleAddToCart}
                >
                  {addingToCart ? 'Adding...' : 'Add to Cart'}
                </button>
              )}
            </>
          )}

          {user?.role === 'student' && course.is_enrolled && (
            <Link to={`/courses/${course.id}/learn`} className="btn btn-primary">
              Open Course Player
            </Link>
          )}

          {isOwner && (
            <>
              <Link to={`/teacher/courses/${course.id}/lessons`} className="btn btn-primary">
                Manage Lessons
              </Link>
              <Link to={`/teacher/courses/${course.id}/quizzes/new`} className="btn btn-secondary">
                Create Quiz
              </Link>
            </>
          )}
        </div>
      </div>

      {Array.isArray(course.lessons) && course.lessons.length > 0 && (
        <div className="card">
          <h2 className="card-title">Course Content</h2>
          <ol className="stack-sm">
            {course.lessons.map((lesson) => (
              <li key={lesson.id}>{lesson.title}</li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}
