import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../api/client';
import BrandLogo from '../components/BrandLogo';
import Icon from '../components/Icon';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    password_confirmation: '',
    role: 'student',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const user = await register(form);
      navigate(user.role === 'teacher' ? '/teacher' : '/my-courses', { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, 'Registration failed.'));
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
            <h2>Start learning without limits.</h2>
            <p>
              Join Nakhli Academy as a student to learn new skills — or as a teacher to
              share your expertise with the world.
            </p>
          </div>
          <div className="auth-features">
            <div className="auth-feature">
              <Icon name="check" size={18} />
              Expert-led video courses
            </div>
            <div className="auth-feature">
              <Icon name="check" size={18} />
              Quizzes with instant feedback
            </div>
            <div className="auth-feature">
              <Icon name="check" size={18} />
              Learn at your own pace, anywhere
            </div>
          </div>
        </aside>

        <div className="auth-card">
          <div>
            <h1 className="page-title">Create your account</h1>
            <p className="page-subtitle">Join as a student or teacher to get started.</p>
          </div>

          {error && <div className="alert alert-error">{error}</div>}

          <form className="stack-md" onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label" htmlFor="reg-name">Full name</label>
              <input
                id="reg-name"
                name="name"
                type="text"
                className="form-input"
                required
                value={form.name}
                onChange={handleChange}
                placeholder="Jane Doe"
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="reg-email">Email</label>
              <input
                id="reg-email"
                name="email"
                type="email"
                className="form-input"
                required
                value={form.email}
                onChange={handleChange}
                placeholder="jane@example.com"
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="reg-role">Account role</label>
              <select
                id="reg-role"
                name="role"
                className="form-select"
                value={form.role}
                onChange={handleChange}
              >
                <option value="student">Student</option>
                <option value="teacher">Teacher</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="reg-password">Password</label>
              <input
                id="reg-password"
                name="password"
                type="password"
                className="form-input"
                required
                minLength={8}
                value={form.password}
                onChange={handleChange}
                placeholder="At least 8 characters"
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="reg-password-confirm">Confirm password</label>
              <input
                id="reg-password-confirm"
                name="password_confirmation"
                type="password"
                className="form-input"
                required
                minLength={8}
                value={form.password_confirmation}
                onChange={handleChange}
                placeholder="Repeat your password"
              />
            </div>

            <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={submitting}>
              {submitting ? 'Creating account...' : 'Create account'}
            </button>
          </form>

          <p className="muted" style={{ textAlign: 'center', margin: 0 }}>
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
