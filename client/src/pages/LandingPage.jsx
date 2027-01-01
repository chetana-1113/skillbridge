import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Code2,
  Globe,
  Palette,
  BarChart3,
  MessageSquare,
  Briefcase,
  Cpu,
  LayoutGrid,
  Compass,
  ArrowLeftRight,
  Users,
  ArrowRight,
  GraduationCap,
  CheckCircle2,
  Star,
  MapPin,
  Lock,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { skillAPI } from '../services/endpoints';
import { useMeta } from '../hooks/useMeta';
import PublicNavbar from '../components/PublicNavbar';
import PublicFooter from '../components/PublicFooter';
import NetworkBackground from '../components/NetworkBackground';
import HeroCollaborationIllustration from '../components/HeroCollaborationIllustration';
import Avatar from '../components/Avatar';
import Loader from '../components/Loader';
import RequestModal from '../components/RequestModal';

const POPULAR_CATEGORIES = [
  {
    title: 'Programming',
    subtitle: 'Python, Java, C++ & logic',
    icon: Code2,
    categoryParam: 'Programming',
  },
  {
    title: 'Web Development',
    subtitle: 'React, Node.js, HTML & CSS',
    icon: Globe,
    categoryParam: 'Web Development',
  },
  {
    title: 'Design & Creativity',
    subtitle: 'UI/UX, Figma & visual arts',
    icon: Palette,
    categoryParam: 'Design & UI/UX',
  },
  {
    title: 'Data Science',
    subtitle: 'Excel, SQL, analytics & BI',
    icon: BarChart3,
    categoryParam: 'Data & Analytics',
  },
  {
    title: 'Communication',
    subtitle: 'Public speaking & writing',
    icon: MessageSquare,
    categoryParam: 'Communication',
  },
  {
    title: 'Business',
    subtitle: 'Finance, strategy & ops',
    icon: Briefcase,
    categoryParam: 'Business & Finance',
  },
  {
    title: 'AI & ML',
    subtitle: 'Machine learning & LLMs',
    icon: Cpu,
    categoryParam: 'AI & Machine Learning',
  },
  {
    title: 'More',
    subtitle: 'Languages, DevOps & beyond',
    icon: LayoutGrid,
    categoryParam: '',
  },
];

const HOW_IT_WORKS = [
  {
    step: 'Step 01',
    title: 'Discover Skills',
    text: 'Find amazing skills to learn or teach across programming, design, business, data, and more.',
    icon: Compass,
  },
  {
    step: 'Step 02',
    title: 'Connect & Exchange',
    text: 'Request a skill exchange with like-minded learners whose strengths complement your goals.',
    icon: ArrowLeftRight,
  },
  {
    step: 'Step 03',
    title: 'Grow Together',
    text: 'Build new skills in scheduled sessions and become part of a supportive peer community.',
    icon: Users,
  },
];

const LandingPage = () => {
  const { isAuthenticated } = useAuth();
  const { categories } = useMeta();

  const [featuredSkills, setFeaturedSkills] = useState([]);
  const [loadingSkills, setLoadingSkills] = useState(false);
  const [skillsError, setSkillsError] = useState('');
  const [requestTarget, setRequestTarget] = useState(null);

  useEffect(() => {
    if (!isAuthenticated) {
      setFeaturedSkills([]);
      setSkillsError('');
      return;
    }

    let active = true;
    setLoadingSkills(true);
    setSkillsError('');
    skillAPI
      .getSkills({ excludeMe: true, type: 'teach' })
      .then(({ data }) => {
        if (active) setFeaturedSkills((data.skills || []).slice(0, 6));
      })
      .catch(() => {
        if (active) setSkillsError('Unable to load live skill exchange listings right now.');
      })
      .finally(() => {
        if (active) setLoadingSkills(false);
      });

    return () => {
      active = false;
    };
  }, [isAuthenticated]);

  return (
    <div>
      <PublicNavbar />

      {/* Hero Section with Signature Interconnected Network Background */}
      <section className="bh-hero">
        <div className="bh-hero-blob bh-hero-blob-1" />
        <div className="bh-hero-blob bh-hero-blob-2" />
        <NetworkBackground />

        <div className="container bh-hero-grid">
          <div className="bh-hero-content">
            <div className="hero-eyebrow">
              <GraduationCap size={16} color="#223A5E" />
              Peer-to-Peer Skill Exchange Platform
            </div>

            <h1>
              Exchange Skills.{' '}
              <span className="hero-accent">Build Connections.</span>
            </h1>

            <p className="hero-subtitle">
              Learn, Teach and Grow together with SkillBridge — where skills find new homes!
            </p>

            <div className="flex flex-wrap gap-3">
              <Link to="/explore" className="btn btn-primary btn-lg">
                Explore Skills <ArrowRight size={18} />
              </Link>
              <Link
                to={isAuthenticated ? '/dashboard' : '/register'}
                className="btn btn-secondary btn-lg"
              >
                {isAuthenticated ? 'Go to Dashboard' : 'Join SkillBridge'}
              </Link>
            </div>

            <div className="hero-stats-strip">
              <span className="hero-stat-item">
                <CheckCircle2 size={17} color="#4D79A8" /> Mutual Skill Matching
              </span>
              <span className="hero-stat-item">
                <CheckCircle2 size={17} color="#4D79A8" /> Peer-to-Peer Sessions
              </span>
              <span className="hero-stat-item">
                <CheckCircle2 size={17} color="#4D79A8" /> Verified Ratings
              </span>
            </div>
          </div>

          <div className="hero-illustration-wrap">
            <div className="hero-illustration-card">
              <HeroCollaborationIllustration />
            </div>
          </div>
        </div>
      </section>

      {/* Popular Skill Categories */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <span className="badge badge-navy mb-2">Explore Disciplines</span>
            <h2>Popular Skill Categories</h2>
            <p>
              Browse topics students and professionals actively teach and learn across SkillBridge.
            </p>
          </div>

          <div className="categories-grid">
            {POPULAR_CATEGORIES.map(({ title, subtitle, icon: Icon, categoryParam }) => (
              <Link
                key={title}
                to={
                  categoryParam
                    ? `/explore?category=${encodeURIComponent(categoryParam)}`
                    : '/explore'
                }
                className="category-card"
              >
                <div className="category-icon-box">
                  <Icon size={22} />
                </div>
                <div>
                  <h3 style={{ fontSize: '1.05rem', marginBottom: '0.2rem' }}>{title}</h3>
                  <p className="text-xs text-muted">{subtitle}</p>
                </div>
                <span
                  className="text-xs font-semibold flex items-center gap-1"
                  style={{ color: '#4D79A8', marginTop: 'auto' }}
                >
                  Browse <ArrowRight size={13} />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* How SkillBridge Works */}
      <section className="section section-white" id="how-it-works">
        <div className="container">
          <div className="section-header">
            <span className="badge badge-sky mb-2">Simple Process</span>
            <h2>How SkillBridge Works</h2>
            <p>
              From finding your ideal learning partner to completing real knowledge exchanges in three clear steps.
            </p>
          </div>

          <div className="steps-3-grid">
            {HOW_IT_WORKS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div key={item.title} style={{ display: 'contents' }}>
                  <div className="step-card-bh">
                    <span className="step-badge-num">{item.step}</span>
                    <div className="step-icon-circle">
                      <Icon size={28} />
                    </div>
                    <h3 style={{ fontSize: '1.18rem', marginBottom: '0.5rem' }}>{item.title}</h3>
                    <p className="text-sm text-secondary" style={{ maxWidth: 260 }}>
                      {item.text}
                    </p>
                  </div>
                  {idx < HOW_IT_WORKS.length - 1 && (
                    <div className="step-arrow" aria-hidden="true">
                      <ArrowRight size={28} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured Skill Exchange Opportunities (LIVE from Backend API) */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <span className="badge badge-navy mb-2">Community Exchange</span>
            <h2>Featured Skill Exchange Opportunities</h2>
            <p>
              Real skill listings shared by SkillBridge members — powered directly by our backend API and MongoDB.
            </p>
          </div>

          {!isAuthenticated ? (
            <div className="card" style={{ textAlign: 'center', padding: '2.75rem 1.75rem', background: 'var(--white)' }}>
              <div className="feature-icon-box" style={{ margin: '0 auto 1rem', width: 56, height: 56 }}>
                <Lock size={24} />
              </div>
              <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>
                Sign in to browse live peer skill listings
              </h3>
              <p className="text-sm text-secondary" style={{ maxWidth: 520, margin: '0 auto 1.4rem' }}>
                To keep member profiles private and exchange requests authentic, live opportunities
                are retrieved from the database once you log in or create a free account.
              </p>

              {categories?.length > 0 && (
                <div className="flex flex-wrap justify-center gap-2 mb-5">
                  {categories.slice(0, 7).map((cat) => (
                    <span key={cat} className="badge badge-blue">
                      {cat}
                    </span>
                  ))}
                </div>
              )}

              <div className="flex justify-center flex-wrap gap-3">
                <Link to="/register" className="btn btn-primary">
                  Join SkillBridge Free
                </Link>
                <Link to="/login" className="btn btn-secondary">
                  Log In to View Listings
                </Link>
              </div>
            </div>
          ) : loadingSkills ? (
            <Loader message="Loading live skill opportunities..." />
          ) : skillsError ? (
            <div className="alert alert-error">{skillsError}</div>
          ) : featuredSkills.length === 0 ? (
            <div className="empty-state">
              <h3>No peer teaching skills listed yet</h3>
              <p>
                Add skills to your profile or explore the directory to see new opportunities as members join.
              </p>
              <Link to="/explore" className="btn btn-primary">
                Open Explore Skills
              </Link>
            </div>
          ) : (
            <>
              <div className="cards-grid-3">
                {featuredSkills.map((skill) => (
                  <div key={skill._id} className="card card-hover flex-col justify-between gap-4">
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <Link
                          to={`/profile/${skill.user?._id}`}
                          className="flex items-center gap-2"
                          style={{ minWidth: 0 }}
                        >
                          <Avatar user={skill.user} size="md" />
                          <div style={{ minWidth: 0 }}>
                            <div
                              className="font-bold text-sm"
                              style={{
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                              }}
                            >
                              {skill.user?.name}
                            </div>
                            <div className="text-xs text-muted flex items-center gap-1">
                              <MapPin size={11} /> {skill.user?.location || 'Remote'}
                            </div>
                          </div>
                        </Link>
                        {skill.user?.reviewCount > 0 && (
                          <span className="badge badge-warning">
                            <Star size={12} fill="#925414" /> {skill.user.averageRating} ({skill.user.reviewCount})
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-2 mb-2">
                        <span className="badge badge-success">Offers: {skill.name}</span>
                        <span className="badge badge-blue">{skill.proficiency}</span>
                      </div>

                      <div className="text-xs font-semibold mb-2" style={{ color: '#4D79A8' }}>
                        {skill.category}
                      </div>

                      {skill.description && (
                        <p className="text-sm text-secondary">{skill.description}</p>
                      )}
                    </div>

                    <div className="flex gap-2" style={{ borderTop: '1px solid var(--pale-blue)', paddingTop: '0.9rem' }}>
                      <Link to={`/skills/${skill._id}`} className="btn btn-secondary btn-sm">
                        Details
                      </Link>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        style={{ flex: 1 }}
                        onClick={() =>
                          setRequestTarget({
                            receiver: skill.user,
                            requestedSkillId: skill._id,
                          })
                        }
                      >
                        <ArrowLeftRight size={14} /> Request Exchange
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex justify-center mt-6">
                <Link to="/explore" className="btn btn-secondary">
                  View All Skill Opportunities <ArrowRight size={16} />
                </Link>
              </div>
            </>
          )}
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="section" style={{ paddingTop: '1rem' }}>
        <div className="container">
          <div className="cta-banner">
            <GraduationCap size={38} color="#D0E1F2" style={{ margin: '0 auto 0.9rem' }} />
            <h2>Ready to Share What You Know?</h2>
            <p>
              Create your SkillBridge profile, add your teaching and learning skills, and discover
              mutual learning partners matched just for you.
            </p>
            <div className="flex justify-center flex-wrap gap-3">
              <Link
                to={isAuthenticated ? '/matches' : '/register'}
                className="btn btn-lg"
                style={{ background: '#FFFFFF', color: '#223A5E' }}
              >
                {isAuthenticated ? 'View My Matches' : 'Join SkillBridge'}
              </Link>
              <Link
                to="/about"
                className="btn btn-lg"
                style={{
                  background: 'rgba(255,255,255,0.14)',
                  color: '#FFFFFF',
                  borderColor: 'rgba(208,225,242,0.45)',
                }}
              >
                Learn More
              </Link>
            </div>
          </div>
        </div>
      </section>

      <PublicFooter />

      <RequestModal
        open={Boolean(requestTarget)}
        receiver={requestTarget?.receiver}
        defaultRequestedSkillId={requestTarget?.requestedSkillId}
        onClose={() => setRequestTarget(null)}
      />
    </div>
  );
};

export default LandingPage;
