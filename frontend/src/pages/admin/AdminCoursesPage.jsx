import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import apiClient, { getErrorMessage } from '../../api/client';
import LoadingSpinner from '../../components/LoadingSpinner';
import CourseThumbnail from '../../components/CourseThumbnail';

export default function AdminCoursesPage() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    apiClient
      .get('/admin/courses')
      .then((res) => setCourses(res.data.data || []))
      .catch((err) => setError(getErrorMessage(err, 'Failed to load courses.')))
      .finally(() => setLoading(false));
  }, []);

  async function handleDelete(courseId) {
    if (!window.confirm('Delete this course permanently?')) return;
    setError('');
    setSuccess('');
    try {
      await apiClient.delete(`/admin/courses/${courseId}`);
      setCourses((prev) => prev.filter((c) => c.id !== courseId));
      setSuccess('Course deleted.');
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to delete course.'));
    }
  }

  if (loading) {
    return (
      <div className="container">
        <LoadingSpinner label="Loading courses..." />
      </div>
    );
  }

  return (
    <div className="container stack-lg">
      <div>
        <h1 className="page-title">Admin — Course Management</h1>
        <p className="page-subtitle">Review and remove any course on the platform.</p>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="table-wrapper">
        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Preview</th>
              <th>Title</th>
              <th>Category</th>
              <th>Teacher</th>
              <th>Price</th>
              <th>Stats</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {courses.length === 0 ? (
              <tr>
                <td colSpan={8} className="muted">
                  No courses available.
                </td>
              </tr>
            ) : (
              courses.map((course) => (
                <tr key={course.id}>
                  <td>#{course.id}</td>
                  <td>
                    <CourseThumbnail course={course} className="table-thumb" />
                  </td>
                  <td>
                    <Link to={`/courses/${course.id}`}>{course.title}</Link>
                  </td>
                  <td>
                    <span className="badge badge-primary">{course.category}</span>
                  </td>
                  <td>{course.teacher?.name || 'Unknown'}</td>
                  <td>{Number(course.price) === 0 ? 'Free' : `$${Number(course.price).toFixed(2)}`}</td>
                  <td className="muted">
                    {course.lessons_count ?? 0} lessons · {course.enrollments_count ?? 0} enrolled
                  </td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() => handleDelete(course.id)}
                    >
                      Delete
                    </button>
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
