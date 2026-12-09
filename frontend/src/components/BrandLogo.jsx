import { Link } from 'react-router-dom';

export default function BrandLogo({ variant = 'lockup' }) {
  if (variant === 'full') {
    return (
      <Link to="/" className="brand-full">
        <img src="/brand/nakhli-logo.png" alt="Nakhli Academy" />
      </Link>
    );
  }

  return (
    <Link to="/" className="brand-lockup">
      <img src="/brand/nakhli-mark.png" alt="" className="brand-mark" />
      <span className="brand-word">
        <span className="brand-name">Nakhli</span>
        <span className="brand-sub">Academy</span>
      </span>
    </Link>
  );
}
