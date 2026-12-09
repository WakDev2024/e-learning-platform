import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import apiClient, { getErrorMessage } from '../../api/client';
import LoadingSpinner from '../../components/LoadingSpinner';
import CourseThumbnail from '../../components/CourseThumbnail';
import Icon from '../../components/Icon';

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
          <h1 className="page-title">My courses</h1>
          <p className="page-subtitle">Track your progress and continue where you left off.</p>
        </div>
        <Link to="/" className="btn btn-secondary">
          Browse more courses
        </Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {enrollments.length === 0 ? (
        <div className="empty-state stack-md">
          <p>You have not enrolled in any courses yet.</p>
          <div>
            <Link to="/" className="btn btn-primary">
              Explore catalogue
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid-cards stagger">
          {enrollments.map((enrollment) => {
            const course = enrollment.course;
            const progress = Math.min(100, Math.max(0, Math.round(enrollment.progress || 0)));

            return (
              <article key={enrollment.id} className="card course-card">
                <Link
                  to={`/courses/${course?.id}/learn`}
                  className="course-card-media"
                  aria-label={`Continue ${course?.title}`}
                >
                  <CourseThumbnail course={course} />
                  <span className="course-card-category">{course?.category || 'Course'}</span>
                  <span className="course-card-play" aria-hidden="true">
                    <Icon name="play" size={20} />
                  </span>
                </Link>

                <div className="course-card-body">
                  <div className="row-between">
                    <h3 className="card-title course-card-title">{course?.title}</h3>
                    <span className={`badge ${progress === 100 ? 'badge-success' : 'badge-primary'}`}>
                      {progress}%
                    </span>
                  </div>

                  <p className="muted" style={{ margin: 0 }}>
                    {course?.teacher?.name || 'Instructor'} · {course?.lessons_count ?? 0} lessons
                  </p>

                  <div className="stack-sm">
                    <div className="row-between">
                      <span className="muted">Progress</span>
                      <span className="muted">{progress}% complete</span>
                    </div>
                    <div className="progress-track" aria-label={`Course progress ${progress}%`}>
                      <div className="progress-fill" style={{ width: `${progress}%` }} />
                    </div>
                  </div>

                  <div className="course-card-footer">
                    <span className="muted">
                      {progress === 0
                        ? 'Ready to start'
                        : progress === 100
                          ? 'Completed'
                          : 'Keep going'}
                    </span>
                    <Link to={`/courses/${course?.id}/learn`} className="btn btn-primary btn-sm">
                      {progress > 0 ? 'Continue' : 'Start learning'}
                      <Icon name="arrow" size={14} />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
