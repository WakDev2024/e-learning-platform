import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import apiClient, { getErrorMessage } from '../../api/client';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function MyCoursesPage() {
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiClient
      .get('/my-courses')
      .then((res) => setEnrollments(res.data.data || []))
      .catch((err) => setError(getErrorMessage(err, 'Failed to load your courses.')))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="container">
        <LoadingSpinner label="Loading your enrolled courses..." />
      </div>
    );
  }

  return (
    <div className="container stack-lg">
      <div className="page-header">
        <div>
          <h1 className="page-title">My Courses</h1>
          <p className="page-subtitle">Track your progress and continue where you left off.</p>
        </div>
        <Link to="/" className="btn btn-secondary">
          Browse More Courses
        </Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {enrollments.length === 0 ? (
        <div className="empty-state stack-md">
          <p>You have not enrolled in any courses yet.</p>
          <div>
            <Link to="/" className="btn btn-primary">
              Explore Catalogue
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid-cards">
          {enrollments.map((enrollment) => {
            const course = enrollment.course;
            const progress = Math.min(100, Math.max(0, Math.round(enrollment.progress || 0)));

            return (
              <article key={enrollment.id} className="card">
                <div className="row-between">
                  <span className="badge badge-primary">{course?.category}</span>
                  <span className={`badge ${progress === 100 ? 'badge-success' : ''}`}>
                    {progress}% complete
                  </span>
                </div>

                <h3 className="card-title">{course?.title}</h3>

                <p className="muted">
                  Instructor: {course?.teacher?.name || 'Instructor'} · {course?.lessons_count ?? 0} lessons
                </p>

                <div className="stack-sm">
                  <div className="progress-track" aria-label={`Course progress ${progress}%`}>
                    <div className="progress-fill" style={{ width: `${progress}%` }} />
                  </div>
                </div>

                <Link to={`/courses/${course?.id}/learn`} className="btn btn-primary">
                  {progress > 0 ? 'Continue Learning' : 'Start Learning'}
                </Link>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
