import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import apiClient, { getErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';
import CourseThumbnail from '../components/CourseThumbnail';
import Icon from '../components/Icon';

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
  const lessons = Array.isArray(course.lessons) ? course.lessons : [];

  return (
    <div className="container stack-lg">
      <div>
        <Link to="/" className="muted">
          &larr; Back to course catalogue
        </Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <section className="card course-hero">
        <div className="course-hero-media">
          <CourseThumbnail course={course} eager />
        </div>

        <div className="course-hero-body">
          <div className="row-gap">
            <span className="badge badge-primary">{course.category}</span>
            {isFree && <span className="badge badge-success">Free</span>}
          </div>

          <h1 className="page-title">{course.title}</h1>

          <p className="page-subtitle">
            {course.description || 'No description provided for this course.'}
          </p>

          <div className="course-meta-list">
            <span className="course-meta-item">
              <Icon name="users" size={15} />
              {course.teacher?.name || 'Unknown instructor'}
            </span>
            <span className="course-meta-item">
              <Icon name="play" size={15} />
              {course.lessons_count ?? 0} lessons
            </span>
            <span className="course-meta-item">
              <Icon name="quiz" size={15} />
              {course.quizzes_count ?? 0} quizzes
            </span>
          </div>
        </div>
      </section>

      <div className="course-detail-layout">
        <div className="stack-lg">
          <div className="card stack-sm">
            <h2 className="card-title">Course content</h2>
            {lessons.length === 0 ? (
              <p className="muted">No lessons have been published for this course yet.</p>
            ) : (
              <ol className="content-lesson-list">
                {lessons.map((lesson, index) => (
                  <li key={lesson.id}>
                    <span className="content-lesson-index">{index + 1}</span>
                    <span>{lesson.title}</span>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </div>

        <aside className="card course-buy-card">
          <div className="course-buy-price">
            <span className={`price ${isFree ? 'is-free' : ''}`}>
              {isFree ? 'Free' : `$${Number(course.price).toFixed(2)}`}
            </span>
          </div>
          <p className="muted" style={{ margin: 0 }}>
            {isFree
              ? 'Free access — start learning today.'
              : 'One-time payment · lifetime access'}
          </p>

          <div className="stack-sm">
            {!user && (
              <button type="button" className="btn btn-primary btn-block" onClick={() => navigate('/login')}>
                Login to enroll
              </button>
            )}

            {user?.role === 'student' && !course.is_enrolled && (
              <>
                <button
                  type="button"
                  className="btn btn-primary btn-block"
                  disabled={enrolling}
                  onClick={handleEnroll}
                >
                  {enrolling
                    ? 'Processing...'
                    : isFree
                      ? 'Enroll for free'
                      : `Enroll & pay $${Number(course.price).toFixed(2)}`}
                </button>

                {course.in_cart ? (
                  <Link to="/cart" className="btn btn-secondary btn-block">
                    In cart — go to checkout
                  </Link>
                ) : (
                  <button
                    type="button"
                    className="btn btn-secondary btn-block"
                    disabled={addingToCart}
                    onClick={handleAddToCart}
                  >
                    {addingToCart ? 'Adding...' : 'Add to cart'}
                  </button>
                )}
              </>
            )}

            {user?.role === 'student' && course.is_enrolled && (
              <Link to={`/courses/${course.id}/learn`} className="btn btn-primary btn-block">
                Continue learning
              </Link>
            )}

            {isOwner && (
              <>
                <Link to={`/teacher/courses/${course.id}/lessons`} className="btn btn-primary btn-block">
                  Manage lessons
                </Link>
                <Link
                  to={`/teacher/courses/${course.id}/quizzes/new`}
                  className="btn btn-secondary btn-block"
                >
                  Create quiz
                </Link>
              </>
            )}
          </div>

          <hr className="divider" />

          <div className="buy-includes">
            <span><Icon name="check" size={16} /> Full lifetime access</span>
            <span><Icon name="check" size={16} /> {course.lessons_count ?? 0} video lessons</span>
            <span><Icon name="check" size={16} /> Auto-graded quizzes</span>
            <span><Icon name="check" size={16} /> Progress tracking</span>
          </div>
        </aside>
      </div>
    </div>
  );
}
