import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import apiClient, { getErrorMessage } from '../../api/client';
import LoadingSpinner from '../../components/LoadingSpinner';

/**
 * Normalize common YouTube links into embeddable URLs for the iframe player.
 */
function toEmbedUrl(url) {
  if (!url) return '';
  try {
    const parsed = new URL(url);
    if (parsed.hostname.includes('youtube.com') && parsed.searchParams.get('v')) {
      return `https://www.youtube.com/embed/${parsed.searchParams.get('v')}`;
    }
    if (parsed.hostname === 'youtu.be') {
      return `https://www.youtube.com/embed/${parsed.pathname.slice(1)}`;
    }
  } catch {
    return url;
  }
  return url;
}

function isDirectVideoFile(url) {
  return /\.(mp4|webm|ogg)(\?.*)?$/i.test(url || '');
}

export default function CoursePlayerPage() {
  const { id } = useParams();

  const [course, setCourse] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [enrollment, setEnrollment] = useState(null);
  const [activeLessonIndex, setActiveLessonIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [savingProgress, setSavingProgress] = useState(false);
  const [error, setError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');

    Promise.all([
      apiClient.get(`/courses/${id}`),
      apiClient.get(`/courses/${id}/lessons`),
      apiClient.get(`/courses/${id}/quizzes`),
      apiClient.get('/my-courses'),
    ])
      .then(([courseRes, lessonsRes, quizzesRes, myCoursesRes]) => {
        setCourse(courseRes.data.data);
        setLessons(lessonsRes.data.data || []);
        setQuizzes(quizzesRes.data.data || []);
        const match = (myCoursesRes.data.data || []).find(
          (item) => Number(item.course_id) === Number(id)
        );
        setEnrollment(match || null);
      })
      .catch((err) => {
        setError(getErrorMessage(err, 'Unable to load course content. Make sure you are enrolled.'));
      })
      .finally(() => setLoading(false));
  }, [id]);

  async function handleUpdateProgress(nextProgress) {
    if (!enrollment) return;
    setSavingProgress(true);
    setStatusMessage('');
    setError('');

    try {
      const clamped = Math.min(100, Math.max(0, Math.round(nextProgress)));
      const res = await apiClient.patch(`/enrollments/${enrollment.id}/progress`, {
        progress: clamped,
      });
      setEnrollment(res.data.data);
      setStatusMessage(`Progress saved: ${clamped}%`);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to update progress.'));
    } finally {
      setSavingProgress(false);
    }
  }

  if (loading) {
    return (
      <div className="container">
        <LoadingSpinner label="Loading course player..." />
      </div>
    );
  }

  if (error && !course) {
    return (
      <div className="container stack-md">
        <div className="alert alert-error">{error}</div>
        <Link to="/my-courses" className="btn btn-secondary">
          Back to My Courses
        </Link>
      </div>
    );
  }

  const activeLesson = lessons[activeLessonIndex] || null;
  const currentProgress = Math.round(enrollment?.progress || 0);
  const suggestedProgress =
    lessons.length > 0 ? Math.round(((activeLessonIndex + 1) / lessons.length) * 100) : 100;

  return (
    <div className="container stack-lg">
      <div className="row-between">
        <div>
          <Link to="/my-courses" className="muted">
            &larr; Back to My Courses
          </Link>
          <h1 className="page-title">{course?.title}</h1>
        </div>
        {enrollment && (
          <div className="stack-sm" style={{ minWidth: '220px' }}>
            <div className="row-between">
              <span className="muted">Course Progress</span>
              <strong>{currentProgress}%</strong>
            </div>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${currentProgress}%` }} />
            </div>
          </div>
        )}
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {statusMessage && <div className="alert alert-success">{statusMessage}</div>}

      <div className="player-layout">
        <div className="card stack-md">
          {activeLesson ? (
            <>
              <div className="video-frame-wrapper">
                {isDirectVideoFile(activeLesson.video_url) ? (
                  <video src={activeLesson.video_url} controls />
                ) : (
                  <iframe
                    src={toEmbedUrl(activeLesson.video_url)}
                    title={activeLesson.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                )}
              </div>

              <div className="row-between">
                <div>
                  <span className="muted">
                    Lesson {activeLessonIndex + 1} of {lessons.length}
                  </span>
                  <h2 className="card-title">{activeLesson.title}</h2>
                </div>

                {enrollment && (
                  <button
                    type="button"
                    className="btn btn-primary"
                    disabled={savingProgress}
                    onClick={() => handleUpdateProgress(Math.max(currentProgress, suggestedProgress))}
                  >
                    {savingProgress ? 'Saving...' : `Mark Lesson Complete (${suggestedProgress}%)`}
                  </button>
                )}
              </div>
            </>
          ) : (
            <div className="empty-state">
              <p>This course does not have any lessons yet.</p>
            </div>
          )}
        </div>

        <aside className="stack-md">
          <div className="card">
            <h2 className="card-title">Lessons</h2>
            {lessons.length === 0 ? (
              <p className="muted">No lessons available.</p>
            ) : (
              <ul className="lesson-list">
                {lessons.map((lesson, idx) => (
                  <li key={lesson.id}>
                    <button
                      type="button"
                      className={`lesson-item-btn ${idx === activeLessonIndex ? 'active' : ''}`}
                      onClick={() => setActiveLessonIndex(idx)}
                    >
                      <span>
                        {idx + 1}. {lesson.title}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="card">
            <h2 className="card-title">Quizzes</h2>
            {quizzes.length === 0 ? (
              <p className="muted">No quizzes added to this course yet.</p>
            ) : (
              <div className="stack-sm">
                {quizzes.map((quiz) => (
                  <Link key={quiz.id} to={`/quizzes/${quiz.id}`} className="btn btn-secondary">
                    Take: {quiz.title} ({quiz.questions_count ?? 0} Qs)
                  </Link>
                ))}
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
