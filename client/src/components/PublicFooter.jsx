import { Link } from 'react-router-dom';
import { GraduationCap } from 'lucide-react';

const PublicFooter = () => (
  <footer className="public-footer">
    <div className="container">
      <div className="footer-grid">
        <div>
          <Link to="/" className="brand-logo light mb-3">
            <span className="brand-icon light">
              <GraduationCap size={20} />
            </span>
            <span>SkillBridge</span>
          </Link>
          <p className="text-sm" style={{ color: '#D0E1F2', maxWidth: 300 }}>
            A peer-to-peer skill exchange platform where learners teach what they know and
            discover new skills together.
          </p>
        </div>

        <div>
          <div className="footer-heading">Platform</div>
          <div className="footer-links">
            <Link to="/">Home</Link>
            <Link to="/explore">Explore Skills</Link>
            <Link to="/matches">Skill Matches</Link>
            <Link to="/dashboard">Dashboard</Link>
          </div>
        </div>

        <div>
          <div className="footer-heading">Company</div>
          <div className="footer-links">
            <Link to="/about">About SkillBridge</Link>
            <Link to="/contact">Contact Us</Link>
            <Link to="/register">Join Community</Link>
            <Link to="/login">Sign In</Link>
          </div>
        </div>

        <div>
          <div className="footer-heading">Exchange Flow</div>
          <div className="footer-links">
            <Link to="/requests">Exchange Requests</Link>
            <Link to="/sessions">Learning Sessions</Link>
            <Link to="/reviews">Reviews &amp; Ratings</Link>
            <Link to="/profile">User Profile</Link>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} SkillBridge. Built with the MERN Stack.</span>
        <span>MongoDB Atlas · Express · React · Node.js</span>
      </div>
    </div>
  </footer>
);

export default PublicFooter;
