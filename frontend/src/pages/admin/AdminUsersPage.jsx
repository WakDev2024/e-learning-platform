import { useEffect, useState } from 'react';
import apiClient, { getErrorMessage } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function AdminUsersPage() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [newUser, setNewUser] = useState({
    name: '',
    email: '',
    password: '',
    role: 'admin',
  });

  async function fetchUsers() {
    setLoading(true);
    setError('');
    try {
      const res = await apiClient.get('/admin/users');
      setUsers(res.data.data || []);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load users.'));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchUsers();
  }, []);

  async function handleCreateUser(e) {
    e.preventDefault();
    setCreating(true);
    setError('');
    setSuccess('');
    try {
      const res = await apiClient.post('/admin/users', newUser);
      setUsers((prev) => [...prev, res.data.data]);
      setNewUser({ name: '', email: '', password: '', role: 'admin' });
      setSuccess('User account created successfully.');
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to create user.'));
    } finally {
      setCreating(false);
    }
  }

  async function handleRoleChange(userId, nextRole) {
    setError('');
    setSuccess('');
    try {
      const res = await apiClient.put(`/admin/users/${userId}`, { role: nextRole });
      setUsers((prev) => prev.map((u) => (u.id === userId ? res.data.data : u)));
      setSuccess('User role updated.');
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to update user role.'));
    }
  }

  async function handleDeleteUser(userId) {
    if (!window.confirm('Delete this user account?')) return;
    setError('');
    setSuccess('');
    try {
      await apiClient.delete(`/admin/users/${userId}`);
      setUsers((prev) => prev.filter((u) => u.id !== userId));
      setSuccess('User deleted.');
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to delete user.'));
    }
  }

  if (loading) {
    return (
      <div className="container">
        <LoadingSpinner label="Loading users..." />
      </div>
    );
  }

  return (
    <div className="container stack-lg">
      <div>
        <h1 className="page-title">Admin — User Management</h1>
        <p className="page-subtitle">Create admin/user accounts, update roles, or remove users.</p>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <form className="card stack-md" onSubmit={handleCreateUser}>
        <h2 className="card-title">Create User / Admin Account</h2>
        <div className="grid-cards">
          <div className="form-group">
            <label className="form-label" htmlFor="admin-new-name">Name</label>
            <input
              id="admin-new-name"
              type="text"
              className="form-input"
              required
              value={newUser.name}
              onChange={(e) => setNewUser((p) => ({ ...p, name: e.target.value }))}
            />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="admin-new-email">Email</label>
            <input
              id="admin-new-email"
              type="email"
              className="form-input"
              required
              value={newUser.email}
              onChange={(e) => setNewUser((p) => ({ ...p, email: e.target.value }))}
            />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="admin-new-pass">Password</label>
            <input
              id="admin-new-pass"
              type="password"
              className="form-input"
              required
              minLength={8}
              value={newUser.password}
              onChange={(e) => setNewUser((p) => ({ ...p, password: e.target.value }))}
            />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="admin-new-role">Role</label>
            <select
              id="admin-new-role"
              className="form-select"
              value={newUser.role}
              onChange={(e) => setNewUser((p) => ({ ...p, role: e.target.value }))}
            >
              <option value="admin">Admin</option>
              <option value="teacher">Teacher</option>
              <option value="student">Student</option>
            </select>
          </div>
        </div>
        <div>
          <button type="submit" className="btn btn-primary" disabled={creating}>
            {creating ? 'Creating...' : 'Create Account'}
          </button>
        </div>
      </form>

      <div className="table-wrapper">
        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id}>
                <td>#{user.id}</td>
                <td>{user.name}</td>
                <td>{user.email}</td>
                <td>
                  <select
                    className="form-select"
                    style={{ maxWidth: '150px' }}
                    value={user.role}
                    onChange={(e) => handleRoleChange(user.id, e.target.value)}
                    aria-label={`Role for ${user.name}`}
                  >
                    <option value="student">student</option>
                    <option value="teacher">teacher</option>
                    <option value="admin">admin</option>
                  </select>
                </td>
                <td>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    disabled={currentUser?.id === user.id}
                    onClick={() => handleDeleteUser(user.id)}
                  >
                    {currentUser?.id === user.id ? 'Current User' : 'Delete'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
