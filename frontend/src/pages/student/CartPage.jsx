import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import apiClient, { getErrorMessage } from '../../api/client';
import LoadingSpinner from '../../components/LoadingSpinner';
import CourseThumbnail from '../../components/CourseThumbnail';

export default function CartPage() {
  const [items, setItems] = useState([]);
  const [subtotal, setSubtotal] = useState(0);
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [checkoutSummary, setCheckoutSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  async function fetchCart() {
    setLoading(true);
    setError('');
    try {
      const res = await apiClient.get('/cart');
      setItems(res.data.data || []);
      setSubtotal(Number(res.data.subtotal || 0));
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load your cart.'));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchCart();
  }, []);

  async function handleRemove(courseId) {
    setError('');
    try {
      await apiClient.delete(`/cart/${courseId}`);
      const nextItems = items.filter((item) => item.id !== courseId);
      setItems(nextItems);
      setSubtotal(nextItems.reduce((sum, item) => sum + Number(item.price || 0), 0));
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to remove course from cart.'));
    }
  }

  async function handleApplyCoupon(e) {
    e.preventDefault();
    setError('');
    setSuccess('');
    if (!couponCode.trim()) return;

    try {
      const res = await apiClient.post('/coupons/validate', { code: couponCode.trim() });
      setAppliedCoupon(res.data.data);
      setSuccess(`Coupon ${res.data.data.code} applied (${res.data.data.discount_percent}% off).`);
    } catch (err) {
      setAppliedCoupon(null);
      setError(getErrorMessage(err, 'Invalid coupon code.'));
    }
  }

  async function handleCheckout() {
    setProcessing(true);
    setError('');
    setSuccess('');

    try {
      const payload = appliedCoupon ? { coupon_code: appliedCoupon.code } : {};
      const res = await apiClient.post('/checkout', payload);
      setCheckoutSummary(res.data.summary);
      setItems([]);
      setSubtotal(0);
      setAppliedCoupon(null);
      setCouponCode('');
      setSuccess('Checkout completed! You are now enrolled in your selected courses.');
    } catch (err) {
      setError(getErrorMessage(err, 'Checkout failed.'));
    } finally {
      setProcessing(false);
    }
  }

  if (loading) {
    return (
      <div className="container">
        <LoadingSpinner label="Loading shopping cart..." />
      </div>
    );
  }

  const discountAmount = appliedCoupon
    ? Number(((subtotal * appliedCoupon.discount_percent) / 100).toFixed(2))
    : 0;
  const total = Math.max(0, Number((subtotal - discountAmount).toFixed(2)));

  return (
    <div className="container stack-lg">
      <div className="page-header">
        <div>
          <h1 className="page-title">Shopping Cart</h1>
          <p className="page-subtitle">Review your selected courses and apply a coupon before checkout.</p>
        </div>
        <Link to="/" className="btn btn-secondary">
          Browse Courses
        </Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {checkoutSummary && (
        <div className="card stack-sm">
          <h2 className="card-title">Receipt Summary</h2>
          <p className="muted">
            Subtotal: ${Number(checkoutSummary.subtotal).toFixed(2)} · Discount: -$
            {Number(checkoutSummary.discount_amount).toFixed(2)} ·{' '}
            <strong>Paid: ${Number(checkoutSummary.total).toFixed(2)}</strong>
            {checkoutSummary.coupon_code ? ` (Coupon: ${checkoutSummary.coupon_code})` : ''}
          </p>
          <div>
            <Link to="/my-courses" className="btn btn-primary">
              Go to My Courses
            </Link>
          </div>
        </div>
      )}

      {items.length === 0 ? (
        !checkoutSummary && (
          <div className="empty-state stack-md">
            <p>Your cart is empty.</p>
            <div>
              <Link to="/" className="btn btn-primary">
                Explore Catalogue
              </Link>
            </div>
          </div>
        )
      ) : (
        <div className="player-layout">
          <div className="stack-md">
            {items.map((course) => (
              <div key={course.id} className="card cart-item">
                <CourseThumbnail course={course} className="cart-thumb" />

                <div className="cart-item-info">
                  <span className="badge badge-primary">{course.category}</span>
                  <h3 className="card-title" style={{ marginTop: '0.4rem' }}>
                    <Link to={`/courses/${course.id}`}>{course.title}</Link>
                  </h3>
                  <p className="muted" style={{ margin: 0 }}>
                    Instructor: {course.teacher?.name || 'Instructor'}
                  </p>
                </div>

                <div className="row-gap">
                  <strong>
                    {Number(course.price) === 0 ? 'Free' : `$${Number(course.price).toFixed(2)}`}
                  </strong>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => handleRemove(course.id)}
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>

          <aside className="card stack-md">
            <h2 className="card-title">Order Summary</h2>

            <form className="row-gap" onSubmit={handleApplyCoupon}>
              <input
                type="text"
                className="form-input"
                style={{ flex: 1 }}
                placeholder="Coupon code (e.g. WELCOME20)"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value)}
              />
              <button type="submit" className="btn btn-secondary">
                Apply
              </button>
            </form>

            <div className="stack-sm">
              <div className="row-between">
                <span className="muted">Subtotal</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              {appliedCoupon && (
                <div className="row-between">
                  <span className="muted">
                    Coupon ({appliedCoupon.code} · {appliedCoupon.discount_percent}% off)
                  </span>
                  <span>-${discountAmount.toFixed(2)}</span>
                </div>
              )}
              <div className="row-between">
                <strong>Total</strong>
                <strong>${total.toFixed(2)}</strong>
              </div>
            </div>

            <button
              type="button"
              className="btn btn-primary"
              disabled={processing}
              onClick={handleCheckout}
            >
              {processing ? 'Processing Payment...' : `Checkout & Pay $${total.toFixed(2)}`}
            </button>
          </aside>
        </div>
      )}
    </div>
  );
}
