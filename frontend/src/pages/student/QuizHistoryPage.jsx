import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import apiClient, { getErrorMessage } from '../../api/client';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function QuizHistoryPage() {
  const [attempts, setAttempts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiClient
      .get('/my-quiz-attempts')
      .then((res) => setAttempts(res.data.data || []))
      .catch((err) => setError(getErrorMessage(err, 'Failed to load quiz history.')))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="container">
        <LoadingSpinner label="Loading quiz history..." />
      </div>
    );
  }

  return (
    <div className="container stack-lg">
      <div className="page-header">
        <div>
          <h1 className="page-title">Quiz History</h1>
          <p className="page-subtitle">Review your past auto-graded quiz attempts and scores.</p>
        </div>
        <Link to="/my-courses" className="btn btn-secondary">
          My Courses
        </Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {attempts.length === 0 ? (
        <div className="empty-state">
          <p>You haven&apos;t submitted any quizzes yet.</p>
        </div>
      ) : (
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Quiz</th>
                <th>Course</th>
                <th>Score</th>
                <th>Result</th>
                <th>Submitted</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {attempts.map((attempt) => (
                <tr key={attempt.id}>
                  <td>{attempt.quiz?.title || `Quiz #${attempt.quiz_id}`}</td>
                  <td>{attempt.quiz?.course_title || '-'}</td>
                  <td>
                    <strong>{attempt.score}%</strong> ({attempt.correct_count}/{attempt.total_questions})
                  </td>
                  <td>
                    <span className={`badge ${attempt.passed ? 'badge-success' : 'badge-warning'}`}>
                      {attempt.passed ? 'Passed' : 'Needs Review'}
                    </span>
                  </td>
                  <td className="muted">
                    {attempt.submitted_at ? new Date(attempt.submitted_at).toLocaleString() : '-'}
                  </td>
                  <td>
                    <Link to={`/quizzes/${attempt.quiz_id}`} className="btn btn-secondary btn-sm">
                      Retake
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
