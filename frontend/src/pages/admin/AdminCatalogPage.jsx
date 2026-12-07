import { useEffect, useState } from 'react';
import apiClient, { getErrorMessage } from '../../api/client';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function AdminCatalogPage() {
  const [categories, setCategories] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [newCategory, setNewCategory] = useState('');
  const [newCoupon, setNewCoupon] = useState({
    code: '',
    discount_percent: '20',
    expires_at: '',
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    Promise.all([apiClient.get('/categories'), apiClient.get('/admin/coupons')])
      .then(([catRes, couponRes]) => {
        setCategories(catRes.data.data || []);
        setCoupons(couponRes.data.data || []);
      })
      .catch((err) => setError(getErrorMessage(err, 'Failed to load catalog settings.')))
      .finally(() => setLoading(false));
  }, []);

  async function handleAddCategory(e) {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      const res = await apiClient.post('/admin/categories', { name: newCategory });
      setCategories((prev) => [...prev, res.data.data].sort((a, b) => a.name.localeCompare(b.name)));
      setNewCategory('');
      setSuccess('Category created.');
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to create category.'));
    }
  }

  async function handleDeleteCategory(categoryId) {
    if (!window.confirm('Delete this category?')) return;
    setError('');
    try {
      await apiClient.delete(`/admin/categories/${categoryId}`);
      setCategories((prev) => prev.filter((c) => c.id !== categoryId));
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to delete category.'));
    }
  }

  async function handleAddCoupon(e) {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      const payload = {
        code: newCoupon.code,
        discount_percent: Number(newCoupon.discount_percent),
        ...(newCoupon.expires_at ? { expires_at: newCoupon.expires_at } : {}),
      };
      const res = await apiClient.post('/admin/coupons', payload);
      setCoupons((prev) => [res.data.data, ...prev]);
      setNewCoupon({ code: '', discount_percent: '20', expires_at: '' });
      setSuccess('Coupon created.');
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to create coupon.'));
    }
  }

  async function handleDeleteCoupon(couponId) {
    if (!window.confirm('Delete this coupon?')) return;
    setError('');
    try {
      await apiClient.delete(`/admin/coupons/${couponId}`);
      setCoupons((prev) => prev.filter((c) => c.id !== couponId));
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to delete coupon.'));
    }
  }

  if (loading) {
    return (
      <div className="container">
        <LoadingSpinner label="Loading categories & coupons..." />
      </div>
    );
  }

  return (
    <div className="container stack-lg">
      <div>
        <h1 className="page-title">Admin — Categories &amp; Coupons</h1>
        <p className="page-subtitle">Manage course categories and promotional discount codes.</p>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <section className="stack-md">
        <form className="card stack-md" onSubmit={handleAddCategory}>
          <h2 className="card-title">Categories</h2>
          <div className="row-gap">
            <input
              type="text"
              className="form-input"
              style={{ flex: 1 }}
              required
              placeholder="New category name (e.g. Cybersecurity)"
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
            />
            <button type="submit" className="btn btn-primary">
              Add Category
            </button>
          </div>
        </form>

        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Slug</th>
                <th>Courses</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((cat) => (
                <tr key={cat.id}>
                  <td>{cat.name}</td>
                  <td className="muted">{cat.slug}</td>
                  <td>{cat.courses_count ?? 0}</td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() => handleDeleteCategory(cat.id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="stack-md">
        <form className="card stack-md" onSubmit={handleAddCoupon}>
          <h2 className="card-title">Coupons</h2>
          <div className="grid-cards">
            <div className="form-group">
              <label className="form-label" htmlFor="coupon-code">Code</label>
              <input
                id="coupon-code"
                type="text"
                className="form-input"
                required
                placeholder="SPRING30"
                value={newCoupon.code}
                onChange={(e) => setNewCoupon((p) => ({ ...p, code: e.target.value }))}
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="coupon-pct">Discount (%)</label>
              <input
                id="coupon-pct"
                type="number"
                min="1"
                max="100"
                className="form-input"
                required
                value={newCoupon.discount_percent}
                onChange={(e) => setNewCoupon((p) => ({ ...p, discount_percent: e.target.value }))}
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="coupon-exp">Expires At (optional)</label>
              <input
                id="coupon-exp"
                type="date"
                className="form-input"
                value={newCoupon.expires_at}
                onChange={(e) => setNewCoupon((p) => ({ ...p, expires_at: e.target.value }))}
              />
            </div>
          </div>
          <div>
            <button type="submit" className="btn btn-primary">
              Create Coupon
            </button>
          </div>
        </form>

        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Discount</th>
                <th>Status</th>
                <th>Expires</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {coupons.map((coupon) => (
                <tr key={coupon.id}>
                  <td><strong>{coupon.code}</strong></td>
                  <td>{coupon.discount_percent}%</td>
                  <td>
                    <span className={`badge ${coupon.is_valid ? 'badge-success' : 'badge-warning'}`}>
                      {coupon.is_valid ? 'Active' : 'Inactive / Expired'}
                    </span>
                  </td>
                  <td className="muted">
                    {coupon.expires_at ? new Date(coupon.expires_at).toLocaleDateString() : 'No expiry'}
                  </td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() => handleDeleteCoupon(coupon.id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
