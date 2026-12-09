import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../api/client';
import BrandLogo from '../components/BrandLogo';
import Icon from '../components/Icon';

function getHomePathForRole(role) {
  if (role === 'teacher') return '/teacher';
  if (role === 'admin') return '/admin/users';
  return '/my-courses';
}

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const user = await login(email, password);
      navigate(getHomePathForRole(user.role), { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, 'Invalid credentials.'));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-shell">
        <aside className="auth-aside">
          <BrandLogo variant="full" />
          <div className="stack-sm">
            <h2>Welcome back to your learning journey.</h2>
            <p>Sign in to keep building skills, resume lessons, and track your progress.</p>
          </div>
          <div className="auth-features">
            <div className="auth-feature">
              <Icon name="check" size={18} />
              Pick up exactly where you left off
            </div>
            <div className="auth-feature">
              <Icon name="check" size={18} />
              Self-paced lessons and quizzes
            </div>
            <div className="auth-feature">
              <Icon name="check" size={18} />
              Progress tracking across every course
            </div>
          </div>
        </aside>

        <div className="auth-card">
          <div>
            <h1 className="page-title">Welcome back</h1>
            <p className="page-subtitle">Sign in to access your courses and dashboard.</p>
          </div>

          {error && <div className="alert alert-error">{error}</div>}

          <form className="stack-md" onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label" htmlFor="login-email">Email</label>
              <input
                id="login-email"
                type="email"
                className="form-input"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student1@elearning.test"
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="login-password">Password</label>
              <input
                id="login-password"
                type="password"
                className="form-input"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
              />
            </div>

            <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={submitting}>
              {submitting ? 'Signing in...' : 'Sign in'}
            </button>
          </form>

          <p className="muted" style={{ textAlign: 'center', margin: 0 }}>
            Don&apos;t have an account? <Link to="/register">Create one for free</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
