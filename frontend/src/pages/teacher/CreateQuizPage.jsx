import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import apiClient, { getErrorMessage } from '../../api/client';
import LoadingSpinner from '../../components/LoadingSpinner';

const emptyQuestion = () => ({
  text: '',
  options: ['', ''],
  correct_index: 0,
});

export default function CreateQuizPage() {
  const { id } = useParams();

  const [course, setCourse] = useState(null);
  const [existingQuizzes, setExistingQuizzes] = useState([]);
  const [title, setTitle] = useState('');
  const [questions, setQuestions] = useState([emptyQuestion()]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    setLoading(true);
    Promise.all([apiClient.get(`/courses/${id}`), apiClient.get(`/courses/${id}/quizzes`)])
      .then(([courseRes, quizzesRes]) => {
        setCourse(courseRes.data.data);
        setExistingQuizzes(quizzesRes.data.data || []);
      })
      .catch((err) => setError(getErrorMessage(err, 'Failed to load course quizzes.')))
      .finally(() => setLoading(false));
  }, [id]);

  function updateQuestion(qIndex, updater) {
    setQuestions((prev) => prev.map((q, idx) => (idx === qIndex ? updater(q) : q)));
  }

  function addQuestion() {
    setQuestions((prev) => [...prev, emptyQuestion()]);
  }

  function removeQuestion(qIndex) {
    setQuestions((prev) => prev.filter((_, idx) => idx !== qIndex));
  }

  function addOption(qIndex) {
    updateQuestion(qIndex, (q) => ({ ...q, options: [...q.options, ''] }));
  }

  function removeOption(qIndex, optIndex) {
    updateQuestion(qIndex, (q) => {
      const nextOptions = q.options.filter((_, idx) => idx !== optIndex);
      const nextCorrect = q.correct_index >= nextOptions.length ? 0 : q.correct_index;
      return { ...q, options: nextOptions, correct_index: nextCorrect };
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');

    try {
      const res = await apiClient.post(`/courses/${id}/quizzes`, {
        title,
        questions,
      });
      setExistingQuizzes((prev) => [...prev, res.data.data]);
      setTitle('');
      setQuestions([emptyQuestion()]);
      setSuccess('Quiz created successfully!');
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to create quiz.'));
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="container">
        <LoadingSpinner label="Loading quizzes..." />
      </div>
    );
  }

  return (
    <div className="container stack-lg">
      <div>
        <Link to="/teacher" className="muted">
          &larr; Back to Teacher Dashboard
        </Link>
        <h1 className="page-title">Quizzes — {course?.title}</h1>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {existingQuizzes.length > 0 && (
        <div className="card stack-sm">
          <h2 className="card-title">Existing Quizzes</h2>
          <ul className="stack-sm">
            {existingQuizzes.map((quiz) => (
              <li key={quiz.id} className="row-between">
                <span>{quiz.title}</span>
                <span className="badge">{quiz.questions_count ?? quiz.questions?.length ?? 0} questions</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <form className="stack-lg" onSubmit={handleSubmit}>
        <div className="card stack-md">
          <h2 className="card-title">Create New Quiz</h2>
          <div className="form-group">
            <label className="form-label" htmlFor="quiz-title">Quiz Title</label>
            <input
              id="quiz-title"
              type="text"
              className="form-input"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Final Assessment"
            />
          </div>
        </div>

        {questions.map((question, qIndex) => (
          <div key={qIndex} className="card stack-md">
            <div className="row-between">
              <h3 className="card-title">Question {qIndex + 1}</h3>
              {questions.length > 1 && (
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  onClick={() => removeQuestion(qIndex)}
                >
                  Remove Question
                </button>
              )}
            </div>

            <div className="form-group">
              <label className="form-label">Question Text</label>
              <input
                type="text"
                className="form-input"
                required
                value={question.text}
                onChange={(e) =>
                  updateQuestion(qIndex, (q) => ({ ...q, text: e.target.value }))
                }
                placeholder="Enter your question..."
              />
            </div>

            <div className="stack-sm">
              <span className="form-label">Options (select the correct answer)</span>
              {question.options.map((opt, optIndex) => (
                <div key={optIndex} className="row-gap">
                  <input
                    type="radio"
                    name={`correct-${qIndex}`}
                    checked={question.correct_index === optIndex}
                    onChange={() =>
                      updateQuestion(qIndex, (q) => ({ ...q, correct_index: optIndex }))
                    }
                    aria-label={`Mark option ${optIndex + 1} as correct`}
                  />
                  <input
                    type="text"
                    className="form-input"
                    style={{ flex: 1 }}
                    required
                    value={opt}
                    onChange={(e) =>
                      updateQuestion(qIndex, (q) => ({
                        ...q,
                        options: q.options.map((item, idx) =>
                          idx === optIndex ? e.target.value : item
                        ),
                      }))
                    }
                    placeholder={`Option ${optIndex + 1}`}
                  />
                  {question.options.length > 2 && (
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => removeOption(qIndex, optIndex)}
                    >
                      Remove
                    </button>
                  )}
                </div>
              ))}
              <div>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => addOption(qIndex)}
                >
                  + Add Option
                </button>
              </div>
            </div>
          </div>
        ))}

        <div className="row-gap">
          <button type="button" className="btn btn-secondary" onClick={addQuestion}>
            + Add Question
          </button>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving Quiz...' : 'Save Quiz'}
          </button>
        </div>
      </form>
    </div>
  );
}
