import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import apiClient, { getErrorMessage } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import LoadingSpinner from '../../components/LoadingSpinner';
import CourseThumbnail from '../../components/CourseThumbnail';
import Icon from '../../components/Icon';

export default function TeacherDashboardPage() {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user?.id) return;
    let active = true;

    apiClient
      .get('/courses', { params: { teacher_id: user.id } })
      .then((res) => {
        if (active) setCourses(res.data.data || []);
      })
      .catch((err) => {
        if (active) setError(getErrorMessage(err, 'Failed to load your courses.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user?.id]);

  async function handleDelete(courseId) {
    if (!window.confirm('Delete this course and all of its lessons and quizzes?')) {
      return;
    }

    try {
      await apiClient.delete(`/courses/${courseId}`);
      setCourses((prev) => prev.filter((c) => c.id !== courseId));
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to delete course.'));
    }
  }

  if (loading) {
    return (
      <div className="container">
        <LoadingSpinner label="Loading teacher dashboard..." />
      </div>
    );
  }

  return (
    <div className="container stack-lg">
      <div className="page-header">
        <div>
          <h1 className="page-title">Teacher dashboard</h1>
          <p className="page-subtitle">Create courses, upload video lessons, and build quizzes.</p>
        </div>
        <Link to="/teacher/courses/new" className="btn btn-primary">
          + Create course
        </Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {courses.length === 0 ? (
        <div className="empty-state stack-md">
          <p>You have not created any courses yet.</p>
          <div>
            <Link to="/teacher/courses/new" className="btn btn-primary">
              Create your first course
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid-cards stagger">
          {courses.map((course) => (
            <article key={course.id} className="card course-card">
              <Link
                to={`/courses/${course.id}`}
                className="course-card-media"
                aria-label={`View ${course.title}`}
              >
                <CourseThumbnail course={course} />
                <span className="course-card-category">{course.category || 'Course'}</span>
                <span className="course-card-play" aria-hidden="true">
                  <Icon name="play" size={20} />
                </span>
              </Link>

              <div className="course-card-body">
                <div className="row-between">
                  <span className="badge badge-primary">{course.category}</span>
                  <span className="badge">
                    {Number(course.price) === 0 ? 'Free' : `$${Number(course.price).toFixed(2)}`}
                  </span>
                </div>

                <h3 className="card-title course-card-title">{course.title}</h3>
                <p className="card-description course-card-desc">
                  {course.description || 'No description provided.'}
                </p>

                <div className="course-card-meta">
                  <span><Icon name="play" size={14} /> {course.lessons_count ?? 0} lessons</span>
                  <span><Icon name="quiz" size={14} /> {course.quizzes_count ?? 0} quizzes</span>
                  <span><Icon name="users" size={14} /> {course.enrollments_count ?? 0} students</span>
                </div>

                <div className="course-card-footer" style={{ flexWrap: 'wrap' }}>
                  <div className="row-gap">
                    <Link to={`/teacher/courses/${course.id}/edit`} className="btn btn-secondary btn-sm">
                      Edit
                    </Link>
                    <Link to={`/teacher/courses/${course.id}/lessons`} className="btn btn-secondary btn-sm">
                      Lessons
                    </Link>
                    <Link to={`/teacher/courses/${course.id}/quizzes/new`} className="btn btn-secondary btn-sm">
                      Quizzes
                    </Link>
                  </div>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => handleDelete(course.id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
