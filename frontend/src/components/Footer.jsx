import { Link } from 'react-router-dom';
import BrandLogo from './BrandLogo';
import Icon from './Icon';

const YEAR = new Date().getFullYear();

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-top">
          <div className="footer-brand">
            <BrandLogo />
            <p>
              Learn without limits. Nakhli Academy brings expert-led courses, structured
              video lessons, and quizzes together so you can build skills that move your
              career forward.
            </p>
          </div>

          <div className="footer-col">
            <h4>Explore</h4>
            <ul>
              <li><Link to="/">All courses</Link></li>
              <li><Link to="/register">Create an account</Link></li>
              <li><Link to="/login">Sign in</Link></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Learn</h4>
            <ul>
              <li><Link to="/my-courses">My courses</Link></li>
              <li><Link to="/cart">Shopping cart</Link></li>
              <li><Link to="/teacher">Teach on Nakhli</Link></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Academy</h4>
            <ul>
              <li><Link to="/">Course catalogue</Link></li>
              <li><Link to="/register">Become a student</Link></li>
              <li><Link to="/register">Become a teacher</Link></li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {YEAR} Nakhli Academy. All rights reserved.</span>
          <span className="row-gap">
            <Icon name="globe" size={15} />
            Learn without limits.
          </span>
        </div>
      </div>
    </footer>
  );
}
