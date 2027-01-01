import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  Search,
  ArrowLeftRight,
  MapPin,
  Star,
  Clock,
  CheckCircle2,
  Info,
  Plus,
} from 'lucide-react';
import { matchAPI } from '../services/endpoints';
import { getErrorMessage } from '../services/api';
import { useMeta } from '../hooks/useMeta';
import { getScoreClass } from '../utils/formatters';
import Avatar from '../components/Avatar';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import RequestModal from '../components/RequestModal';

const SkillMatchingPage = () => {
  const { categories } = useMeta();

  const [matches, setMatches] = useState([]);
  const [summary, setSummary] = useState({ mutualCount: 0, partialCount: 0, myTeachCount: 0, myLearnCount: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [type, setType] = useState('all');
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [minScore, setMinScore] = useState(0);

  const [requestConfig, setRequestConfig] = useState(null);

  const loadMatches = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (type !== 'all') params.type = type;
      if (category !== 'All') params.category = category;
      if (search.trim()) params.search = search.trim();
      if (minScore > 0) params.minScore = minScore;

      const { data } = await matchAPI.getMatches(params);
      setMatches(data.matches || []);
      setSummary(data.summary || { mutualCount: 0, partialCount: 0, myTeachCount: 0, myLearnCount: 0 });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [type, category, search, minScore]);

  useEffect(() => {
    const timer = setTimeout(loadMatches, 220);
    return () => clearTimeout(timer);
  }, [loadMatches]);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Skill Matching Engine</h1>
          <p className="text-sm text-muted mt-1">
            Matches are calculated deterministically from your skills, proficiency, and availability.
          </p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <span className="badge badge-success" style={{ padding: '0.45rem 0.85rem', fontSize: '0.82rem' }}>
            {summary.mutualCount} Mutual
          </span>
          <span className="badge badge-blue" style={{ padding: '0.45rem 0.85rem', fontSize: '0.82rem' }}>
            {summary.partialCount} Partial
          </span>
        </div>
      </div>

      {/* Algorithm Explanation Banner */}
      <div className="alert alert-info mb-5">
        <Info size={18} style={{ flexShrink: 0, marginTop: 2 }} />
        <div>
          <strong>How Compatibility Scores Work (0–100%):</strong>{' '}
          Mutual Swap Bonus (up to 40 pts) + Goal Coverage (up to 40 pts) + Proficiency Alignment
          (up to 10 pts) + Shared Availability (up to 10 pts). Zero random percentages.
        </div>
      </div>

      {/* Filters */}
      <div className="card mb-5" style={{ padding: '1rem 1.25rem' }}>
        <div className="filter-bar" style={{ marginBottom: 0 }}>
          <div className="search-input-wrap">
            <Search size={17} />
            <input
              type="text"
              className="form-input"
              placeholder="Search by peer name, location, or skill..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            className="form-select"
            style={{ width: 'auto', minWidth: 150 }}
            value={type}
            onChange={(e) => setType(e.target.value)}
          >
            <option value="all">All Match Types</option>
            <option value="mutual">Mutual Only</option>
            <option value="partial">Partial Only</option>
          </select>

          <select
            className="form-select"
            style={{ width: 'auto', minWidth: 170 }}
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="All">All Categories</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            className="form-select"
            style={{ width: 'auto', minWidth: 145 }}
            value={minScore}
            onChange={(e) => setMinScore(Number(e.target.value))}
          >
            <option value={0}>Any Score</option>
            <option value={40}>40%+ Match</option>
            <option value={60}>60%+ Match</option>
            <option value={80}>80%+ Match</option>
          </select>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <Loader message="Calculating compatibility scores..." />
      ) : matches.length === 0 ? (
        <EmptyState
          icon={Sparkles}
          title={
            summary.myTeachCount === 0 && summary.myLearnCount === 0
              ? 'Add skills to unlock personalized matches'
              : 'No matches match your current filters'
          }
          description={
            summary.myTeachCount === 0 && summary.myLearnCount === 0
              ? 'Visit your profile to add skills you can teach and skills you want to learn.'
              : 'Try lowering the minimum score or adding more skills to expand your network.'
          }
          action={
            <Link to="/profile" className="btn btn-primary">
              <Plus size={16} /> Manage My Skills
            </Link>
          }
        />
      ) : (
        <div className="cards-grid-2">
          {matches.map((match) => {
            const bestTheyTeach = match.theyCanTeachMe[0];
            const bestITeach = match.iCanTeachThem[0];

            return (
              <div key={match.user._id} className="card card-hover flex-col justify-between gap-4">
                <div>
                  {/* Header */}
                  <div className="flex items-center justify-between flex-wrap gap-3 mb-3">
                    <Link to={`/profile/${match.user._id}`} className="flex items-center gap-3">
                      <Avatar user={match.user} size="lg" />
                      <div>
                        <h3 style={{ fontSize: '1.15rem' }}>{match.user.name}</h3>
                        <div className="text-xs text-muted flex items-center gap-2 flex-wrap mt-1">
                          <span className="flex items-center gap-1">
                            <MapPin size={12} /> {match.user.location || 'Remote'}
                          </span>
                          <span>• {match.user.experienceLevel}</span>
                          {match.user.reviewCount > 0 && (
                            <span className="flex items-center gap-1 font-semibold" style={{ color: '#b45309' }}>
                              <Star size={12} fill="#f59e0b" color="#f59e0b" />
                              {match.user.averageRating} ({match.user.reviewCount})
                            </span>
                          )}
                        </div>
                      </div>
                    </Link>

                    <div style={{ textAlign: 'right' }}>
                      <div className={`score-pill ${getScoreClass(match.compatibilityScore)}`}>
                        <Sparkles size={13} /> {match.compatibilityScore}% Match
                      </div>
                      <div className="mt-1">
                        <span
                          className={`badge ${
                            match.matchType === 'mutual' ? 'badge-success' : 'badge-navy'
                          }`}
                        >
                          {match.matchType === 'mutual' ? 'Mutual Match' : 'Partial Match'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Compatibility Bar + Breakdown */}
                  <div className="progress-track mb-2">
                    <div
                      className="progress-fill"
                      style={{ width: `${match.compatibilityScore}%` }}
                    />
                  </div>
                  <div className="flex flex-wrap gap-3 text-xs text-muted mb-3">
                    <span>Mutual: {match.scoreBreakdown.mutualPoints}/40</span>
                    <span>Coverage: {match.scoreBreakdown.coveragePoints}/40</span>
                    <span>Level: {match.scoreBreakdown.proficiencyPoints}/10</span>
                    <span>Time: {match.scoreBreakdown.availabilityPoints}/10</span>
                  </div>

                  {/* Directional Skill Chips */}
                  <div
                    style={{
                      background: 'var(--bg)',
                      borderRadius: 'var(--radius-md)',
                      padding: '0.85rem',
                      marginBottom: '0.85rem',
                    }}
                  >
                    {match.theyCanTeachMe.length > 0 && (
                      <div className="mb-2">
                        <div className="text-xs font-semibold text-muted mb-1">
                          They can teach you:
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {match.theyCanTeachMe.map((s, idx) => (
                            <span key={`in-${idx}`} className="badge badge-success">
                              {s.teacherSkillName} ({s.teacherProficiency})
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {match.iCanTeachThem.length > 0 && (
                      <div>
                        <div className="text-xs font-semibold text-muted mb-1">
                          You can teach them:
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {match.iCanTeachThem.map((s, idx) => (
                            <span key={`out-${idx}`} className="badge badge-blue">
                              {s.teacherSkillName} ({s.teacherProficiency})
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Explanation */}
                  <div className="flex-col gap-1 mb-2">
                    {match.explanation.slice(0, 3).map((line, i) => (
                      <div key={i} className="text-xs text-secondary flex items-start gap-2">
                        <CheckCircle2 size={13} color="#4D79A8" style={{ flexShrink: 0, marginTop: 2 }} />
                        <span>{line}</span>
                      </div>
                    ))}
                  </div>

                  {match.sharedAvailability?.length > 0 && (
                    <div className="text-xs text-muted flex items-center gap-1 mt-2">
                      <Clock size={12} /> Shared slots: {match.sharedAvailability.join(', ')}
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="flex gap-2 flex-wrap" style={{ borderTop: '1px solid var(--border)', paddingTop: '0.9rem' }}>
                  <Link to={`/profile/${match.user._id}`} className="btn btn-secondary btn-sm">
                    View Profile
                  </Link>
                  {match.existingRequest ? (
                    <Link to="/requests" className="btn btn-navy btn-sm" style={{ flex: 1 }}>
                      Request {match.existingRequest.status} ({match.existingRequest.direction})
                    </Link>
                  ) : (
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      style={{ flex: 1 }}
                      onClick={() =>
                        setRequestConfig({
                          receiver: match.user,
                          defaultOfferedSkillId: bestITeach?.teacherSkillId || '',
                          defaultRequestedSkillId: bestTheyTeach?.teacherSkillId || '',
                        })
                      }
                    >
                      <ArrowLeftRight size={14} /> Send Exchange Request
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <RequestModal
        open={Boolean(requestConfig)}
        receiver={requestConfig?.receiver}
        defaultOfferedSkillId={requestConfig?.defaultOfferedSkillId}
        defaultRequestedSkillId={requestConfig?.defaultRequestedSkillId}
        onClose={() => setRequestConfig(null)}
        onSent={loadMatches}
      />
    </div>
  );
};

export default SkillMatchingPage;
