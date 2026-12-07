import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import apiClient, { getErrorMessage } from '../../api/client';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function QuizPage() {
  const { id } = useParams();

  const [quiz, setQuiz] = useState(null);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    setResult(null);
    setAnswers({});

    apiClient
      .get(`/quizzes/${id}`)
      .then((res) => setQuiz(res.data.data))
      .catch((err) => setError(getErrorMessage(err, 'Unable to load quiz.')))
      .finally(() => setLoading(false));
  }, [id]);

  function selectOption(questionId, optionIndex) {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: optionIndex,
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      const response = await apiClient.post(`/quizzes/${id}/submit`, { answers });
      setResult(response.data.data);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to submit quiz.'));
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="container">
        <LoadingSpinner label="Loading quiz..." />
      </div>
    );
  }

  if (error && !quiz) {
    return (
      <div className="container stack-md">
        <div className="alert alert-error">{error}</div>
        <Link to="/my-courses" className="btn btn-secondary">
          Back to My Courses
        </Link>
      </div>
    );
  }

  if (!quiz) return null;

  const questions = quiz.questions || [];

  return (
    <div className="container stack-lg">
      <div className="row-between">
        <div>
          <Link to={`/courses/${quiz.course_id}/learn`} className="muted">
            &larr; Back to Course Player
          </Link>
          <h1 className="page-title">{quiz.title}</h1>
        </div>
        <span className="badge badge-primary">{questions.length} Questions</span>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {result ? (
        <div className="stack-lg">
          <div className="quiz-result-banner stack-sm">
            <span className={`badge ${result.passed ? 'badge-success' : 'badge-warning'}`}>
              {result.passed ? 'Passed' : 'Keep Practicing'}
            </span>
            <p className="quiz-score">{result.score}%</p>
            <p className="muted">
              You answered {result.correct_count} out of {result.total_questions} questions correctly.
            </p>
            <div className="row-gap" style={{ justifyContent: 'center', marginTop: '0.5rem' }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setResult(null);
                  setAnswers({});
                }}
              >
                Retake Quiz
              </button>
              <Link to={`/courses/${quiz.course_id}/learn`} className="btn btn-primary">
                Return to Course
              </Link>
              <Link to="/quiz-history" className="btn btn-secondary">
                View Quiz History
              </Link>
            </div>
          </div>

          <div className="stack-md">
            {questions.map((question, qIndex) => {
              const item = result.breakdown?.find((b) => b.question_id === question.id);
              return (
                <div key={question.id} className="card">
                  <div className="row-between">
                    <strong>
                      {qIndex + 1}. {question.text}
                    </strong>
                    <span className={`badge ${item?.is_correct ? 'badge-success' : 'badge-warning'}`}>
                      {item?.is_correct ? 'Correct' : 'Incorrect'}
                    </span>
                  </div>
                  <p className="muted">
                    Your answer:{' '}
                    {item?.selected_index !== null && item?.selected_index !== undefined
                      ? question.options[item.selected_index]
                      : 'Not answered'}{' '}
                    · Correct answer: <strong>{question.options[item?.correct_index]}</strong>
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <form className="stack-lg" onSubmit={handleSubmit}>
          {questions.map((question, qIndex) => (
            <div key={question.id} className="card stack-sm">
              <h3>
                {qIndex + 1}. {question.text}
              </h3>

              <div className="stack-sm">
                {question.options.map((optionText, optIndex) => {
                  const isSelected = answers[question.id] === optIndex;
                  return (
                    <label
                      key={optIndex}
                      className={`quiz-option ${isSelected ? 'selected' : ''}`}
                    >
                      <input
                        type="radio"
                        name={`question-${question.id}`}
                        checked={isSelected}
                        onChange={() => selectOption(question.id, optIndex)}
                      />
                      <span>{optionText}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          ))}

          <div>
            <button type="submit" className="btn btn-primary" disabled={submitting || questions.length === 0}>
              {submitting ? 'Grading...' : 'Submit Quiz'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
