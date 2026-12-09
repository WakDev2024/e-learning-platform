import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import BrandLogo from './BrandLogo';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const initial = user?.name?.trim().charAt(0).toUpperCase() || 'U';

  async function handleLogout() {
    await logout();
    navigate('/login');
  }

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <BrandLogo />

        <nav className="navbar-links" aria-label="Main navigation">
          <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            Courses
          </NavLink>

          {user?.role === 'student' && (
            <>
              <NavLink to="/my-courses" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                My Courses
              </NavLink>
              <NavLink to="/cart" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                Cart
              </NavLink>
            </>
          )}

          {user?.role === 'teacher' && (
            <>
              <NavLink to="/teacher" end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                Dashboard
              </NavLink>
              <NavLink to="/teacher/courses/new" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                New Course
              </NavLink>
            </>
          )}

          {user?.role === 'admin' && (
            <>
              <NavLink to="/admin/users" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                Users
              </NavLink>
              <NavLink to="/admin/courses" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                Manage Courses
              </NavLink>
              <NavLink to="/admin/catalog" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                Categories &amp; Coupons
              </NavLink>
            </>
          )}
        </nav>

        <div className="navbar-user">
          {user ? (
            <>
              <span className="user-chip">
                <span className="avatar">{initial}</span>
                {user.name}
                <span className="badge badge-primary">{user.role}</span>
              </span>
              <button type="button" className="btn btn-secondary btn-sm" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className="btn btn-ghost btn-sm">
                Login
              </NavLink>
              <NavLink to="/register" className="btn btn-primary btn-sm">
                Get started
              </NavLink>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
