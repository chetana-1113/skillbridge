import { Link } from 'react-router-dom';
import {
  GraduationCap,
  Sparkles,
  ShieldCheck,
  Users,
  ArrowLeftRight,
  Target,
  ArrowRight,
} from 'lucide-react';
import PublicNavbar from '../components/PublicNavbar';
import PublicFooter from '../components/PublicFooter';
import { useAuth } from '../context/AuthContext';

const PILLARS = [
  {
    icon: Target,
    title: 'Accessible Peer Learning',
    text: 'Every learner already knows something valuable. SkillBridge turns existing strengths into free opportunities to learn something new.',
  },
  {
    icon: Sparkles,
    title: 'Transparent Matching',
    text: 'Our deterministic matching engine scores mutual overlap (40 pts), learning goal coverage (40 pts), proficiency alignment (10 pts), and shared availability (10 pts).',
  },
  {
    icon: ShieldCheck,
    title: 'Built with Trust & Security',
    text: 'JWT authentication, bcrypt password hashing, role-based access control, verified completed-exchange reviews, and admin moderation protect the community.',
  },
];

const AboutPage = () => {
  const { isAuthenticated } = useAuth();

  return (
    <div>
      <PublicNavbar />

      <section className="page-hero-banner">
        <div className="container">
          <span className="badge badge-navy mb-3">
            <GraduationCap size={14} /> About SkillBridge
          </span>
          <h1>Where Skills Find New Homes</h1>
          <p>
            SkillBridge is a peer-to-peer skill exchange platform designed to connect students and
            professionals who want to teach what they know and learn what they need—together.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="cards-grid-3 mb-6">
            {PILLARS.map(({ icon: Icon, title, text }) => (
              <div key={title} className="card card-hover">
                <div className="feature-icon-box">
                  <Icon size={23} />
                </div>
                <h2 style={{ fontSize: '1.15rem', marginBottom: '0.5rem' }}>{title}</h2>
                <p className="text-sm text-secondary">{text}</p>
              </div>
            ))}
          </div>

          <div className="card" style={{ padding: '2.25rem' }}>
            <div className="cards-grid-2" style={{ alignItems: 'center', gap: '2rem' }}>
              <div>
                <span className="badge badge-sky mb-2">Real-World Example</span>
                <h2 style={{ fontSize: '1.65rem', marginBottom: '0.75rem' }}>
                  Mutual Skill Exchange in Action
                </h2>
                <p className="text-sm text-secondary mb-3">
                  Suppose <strong>User A</strong> can teach <strong>Python</strong> and wants to
                  learn <strong>Excel</strong>, while <strong>User B</strong> can teach{' '}
                  <strong>Excel</strong> and wants to learn <strong>Python</strong>.
                </p>
                <p className="text-sm text-secondary mb-4">
                  SkillBridge automatically detects this two-way match, calculates a deterministic
                  compatibility score from MongoDB records, and guides both learners from request
                  acceptance to scheduled sessions and verified reviews.
                </p>
                <Link
                  to={isAuthenticated ? '/matches' : '/register'}
                  className="btn btn-primary"
                >
                  {isAuthenticated ? 'Explore Your Matches' : 'Join SkillBridge'}
                  <ArrowRight size={16} />
                </Link>
              </div>

              <div className="flex-col gap-3">
                <div style={{ background: 'var(--off-white)', border: '1px solid var(--pale-blue)', borderRadius: 'var(--radius-md)', padding: '1.15rem' }}>
                  <div className="flex items-center gap-2 font-bold mb-1">
                    <Users size={17} color="#223A5E" /> Full-Stack MERN Architecture
                  </div>
                  <p className="text-xs text-secondary">
                    React + Vite frontend, Node.js &amp; Express REST API, and MongoDB Atlas cloud database via Mongoose ODM.
                  </p>
                </div>
                <div style={{ background: 'var(--off-white)', border: '1px solid var(--pale-blue)', borderRadius: 'var(--radius-md)', padding: '1.15rem' }}>
                  <div className="flex items-center gap-2 font-bold mb-1">
                    <ArrowLeftRight size={17} color="#355982" /> End-to-End Exchange Lifecycle
                  </div>
                  <p className="text-xs text-secondary">
                    Profile setup → Skills → Matching → Exchange Requests → Learning Sessions → Completed Exchange Reviews.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
};

export default AboutPage;
