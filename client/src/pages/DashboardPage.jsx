import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  GraduationCap,
  Sparkles,
  Clock,
  CheckCircle2,
  Calendar,
  Star,
  ArrowRight,
  Plus,
  ArrowLeftRight,
  MapPin,
  Edit3,
} from 'lucide-react';
import { dashboardAPI, userAPI } from '../services/endpoints';
import { getErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { formatDateTime, getScoreClass, getStatusBadgeClass, timeAgo } from '../utils/formatters';
import Loader from '../components/Loader';
import Avatar from '../components/Avatar';
import SkillModal from '../components/SkillModal';

const DashboardPage = () => {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [profileData, setProfileData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [skillModal, setSkillModal] = useState({ open: false, type: 'teach' });

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [dashRes, profRes] = await Promise.all([
        dashboardAPI.getDashboard(),
        userAPI.getMyProfile(),
      ]);
      setData(dashRes.data);
      setProfileData(profRes.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  if (loading) return <Loader message="Loading your dashboard..." />;

  const stats = data?.stats || {};
  const topMatches = data?.topMatches || [];
  const upcomingSessions = data?.upcomingSessions || [];
  const recentActivities = data?.recentActivities || [];
  const teachingSkills = profileData?.teachingSkills || [];
  const learningSkills = profileData?.learningSkills || [];
  const profile = profileData?.user || user;

  const statCards = [
    {
      label: 'Skills Offered',
      value: stats.teachingSkills ?? 0,
      icon: GraduationCap,
      to: '/profile',
    },
    {
      label: 'Skills Wanted',
      value: stats.learningSkills ?? 0,
      icon: BookOpen,
      to: '/profile',
    },
    {
      label: 'Learning Partners',
      value: stats.availableMatches ?? 0,
      icon: Sparkles,
      sub: `${stats.mutualMatches ?? 0} mutual`,
      to: '/matches',
    },
    {
      label: 'Exchange Requests',
      value: stats.pendingRequests ?? 0,
      icon: Clock,
      sub: `${stats.pendingReceived ?? 0} received`,
      to: '/requests',
    },
    {
      label: 'Accepted Swaps',
      value: stats.acceptedExchanges ?? 0,
      icon: CheckCircle2,
      to: '/requests',
    },
  ];

  return (
    <div>
      {/* Welcome Banner & Profile Overview */}
      <div className="welcome-banner">
        <div className="flex items-center gap-4 flex-wrap">
          <Avatar user={profile} size="lg" />
          <div>
            <h1>Welcome back, {profile?.name?.split(' ')[0]}!</h1>
            <p className="mt-1">
              Manage your skills, connect with learning partners, and track your active exchanges.
            </p>
            <div className="flex items-center gap-3 flex-wrap mt-2 text-xs" style={{ color: '#D0E1F2' }}>
              <span className="flex items-center gap-1">
                <MapPin size={13} /> {profile?.location || 'Location not set'}
              </span>
              <span>• {profile?.experienceLevel || 'Member'}</span>
              {stats.reviewCount > 0 && (
                <span className="flex items-center gap-1 font-semibold">
                  <Star size={13} fill="#D0E1F2" color="#D0E1F2" /> {stats.averageRating} ({stats.reviewCount})
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex gap-2 flex-wrap">
          <Link
            to="/profile/edit"
            className="btn btn-sm"
            style={{ background: 'rgba(255,255,255,0.14)', color: '#fff', borderColor: 'rgba(208,225,242,0.4)' }}
          >
            <Edit3 size={15} /> Edit Profile
          </Link>
          <button
            type="button"
            className="btn btn-sm"
            style={{ background: '#FFFFFF', color: '#223A5E' }}
            onClick={() => setSkillModal({ open: true, type: 'teach' })}
          >
            <Plus size={15} /> Add Skill
          </button>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {/* Activity Statistics */}
      <div className="stats-grid">
        {statCards.map(({ label, value, icon: Icon, sub, to }) => (
          <Link key={label} to={to} className="stat-card card-hover">
            <div>
              <div className="stat-label">{label}</div>
              <div className="stat-value">{value}</div>
              {sub && <div className="text-xs text-muted mt-1">{sub}</div>}
            </div>
            <div className="stat-icon">
              <Icon size={21} />
            </div>
          </Link>
        ))}
      </div>

      {/* Skills Offered & Skills Wanted Quick Overview */}
      <div className="cards-grid-2 mb-6">
        <div className="card">
          <div className="card-header">
            <div className="flex items-center gap-2">
              <GraduationCap size={19} color="#223A5E" />
              <h2 className="card-title">Skills Offered</h2>
              <span className="badge badge-success">{teachingSkills.length}</span>
            </div>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setSkillModal({ open: true, type: 'teach' })}
            >
              <Plus size={14} /> Add
            </button>
          </div>
          {teachingSkills.length === 0 ? (
            <p className="text-sm text-muted">
              Add skills you can teach so peers can send you exchange requests.
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {teachingSkills.map((s) => (
                <Link key={s._id} to={`/skills/${s._id}`} className="badge badge-success" style={{ padding: '0.4rem 0.8rem', fontSize: '0.82rem' }}>
                  {s.name} · {s.proficiency}
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <div className="card-header">
            <div className="flex items-center gap-2">
              <BookOpen size={19} color="#4D79A8" />
              <h2 className="card-title">Skills Wanted</h2>
              <span className="badge badge-navy">{learningSkills.length}</span>
            </div>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setSkillModal({ open: true, type: 'learn' })}
            >
              <Plus size={14} /> Add
            </button>
          </div>
          {learningSkills.length === 0 ? (
            <p className="text-sm text-muted">
              Add skills you want to learn to unlock mutual partner recommendations.
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {learningSkills.map((s) => (
                <Link key={s._id} to={`/skills/${s._id}`} className="badge badge-blue" style={{ padding: '0.4rem 0.8rem', fontSize: '0.82rem' }}>
                  {s.name} · {s.proficiency}
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Main Grid: Recommended Partners + Sessions & Activities */}
      <div className="dashboard-grid">
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Recommended Learning Partners</h2>
            <Link to="/matches" className="text-sm text-brand font-semibold flex items-center gap-1">
              See all <ArrowRight size={14} />
            </Link>
          </div>

          {topMatches.length === 0 ? (
            <div className="empty-state" style={{ padding: '2rem 1rem' }}>
              <h3>No learning partners yet</h3>
              <p>
                Add teaching and learning skills to discover mutual and partial partners.
              </p>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => setSkillModal({ open: true, type: 'learn' })}
              >
                Add Skill
              </button>
            </div>
          ) : (
            <div className="flex-col gap-3">
              {topMatches.map((match) => (
                <div
                  key={match.user._id}
                  style={{
                    border: '1px solid var(--pale-blue)',
                    background: 'var(--off-white)',
                    borderRadius: 'var(--radius-md)',
                    padding: '1rem',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.6rem',
                  }}
                >
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div className="flex items-center gap-3">
                      <Avatar user={match.user} size="md" />
                      <div>
                        <Link
                          to={`/profile/${match.user._id}`}
                          className="font-bold text-sm"
                          style={{ color: '#223A5E' }}
                        >
                          {match.user.name}
                        </Link>
                        <div className="text-xs text-muted">
                          {match.user.location || match.user.experienceLevel}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`badge ${
                          match.matchType === 'mutual' ? 'badge-success' : 'badge-navy'
                        }`}
                      >
                        {match.matchType === 'mutual' ? 'Mutual Match' : 'Partial Match'}
                      </span>
                      <span className={`score-pill ${getScoreClass(match.compatibilityScore)}`}>
                        {match.compatibilityScore}%
                      </span>
                    </div>
                  </div>
                  <p className="text-xs text-secondary">{match.summary}</p>
                  <div className="flex flex-wrap gap-2">
                    {match.theyCanTeachMe.slice(0, 2).map((s, idx) => (
                      <span key={`t-${idx}`} className="badge badge-success">
                        Teaches: {s.teacherSkillName}
                      </span>
                    ))}
                    {match.iCanTeachThem.slice(0, 2).map((s, idx) => (
                      <span key={`l-${idx}`} className="badge badge-blue">
                        Wants: {s.learnerSkillName}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex-col gap-5">
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Upcoming Sessions</h2>
              <Link to="/sessions" className="text-sm text-brand font-semibold">
                Manage
              </Link>
            </div>
            {upcomingSessions.length === 0 ? (
              <p className="text-sm text-muted">
                No upcoming sessions scheduled. Accept an exchange request to schedule one!
              </p>
            ) : (
              <div className="flex-col gap-3">
                {upcomingSessions.map((session) => (
                  <div
                    key={session._id}
                    style={{
                      padding: '0.88rem',
                      borderRadius: 'var(--radius-sm)',
                      background: 'var(--off-white)',
                      border: '1px solid var(--pale-blue)',
                    }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-sm">{session.title}</span>
                      <span className="badge badge-navy">{session.durationMinutes}m</span>
                    </div>
                    <div className="text-xs text-muted mt-1 flex items-center gap-1">
                      <Calendar size={12} /> {formatDateTime(session.scheduledDate)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Recent Activity</h2>
              {stats.reviewCount > 0 && (
                <span className="badge badge-warning">
                  <Star size={12} fill="#925414" /> {stats.averageRating} ({stats.reviewCount})
                </span>
              )}
            </div>

            {recentActivities.length === 0 ? (
              <p className="text-sm text-muted">
                Your recent skills, exchange requests, and reviews will appear here.
              </p>
            ) : (
              <div className="activity-list">
                {recentActivities.map((act) => (
                  <div key={act.id} className="activity-item">
                    <div
                      className="activity-dot"
                      style={{
                        background:
                          act.type === 'skill'
                            ? '#D0E1F2'
                            : act.type === 'review'
                            ? '#FDF5E9'
                            : '#F3F8FD',
                        color:
                          act.type === 'skill'
                            ? '#223A5E'
                            : act.type === 'review'
                            ? '#925414'
                            : '#4D79A8',
                      }}
                    >
                      {act.type === 'skill' ? (
                        <BookOpen size={15} />
                      ) : act.type === 'review' ? (
                        <Star size={15} />
                      ) : (
                        <ArrowLeftRight size={15} />
                      )}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div className="text-sm font-semibold">{act.title}</div>
                      <div className="text-xs text-muted">{act.subtitle}</div>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs text-muted">{timeAgo(act.timestamp)}</span>
                        {act.status && (
                          <span className={`badge ${getStatusBadgeClass(act.status)}`}>
                            {act.status}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <SkillModal
        open={skillModal.open}
        defaultType={skillModal.type}
        onClose={() => setSkillModal({ open: false, type: 'teach' })}
        onSaved={loadDashboard}
      />
    </div>
  );
};

export default DashboardPage;
