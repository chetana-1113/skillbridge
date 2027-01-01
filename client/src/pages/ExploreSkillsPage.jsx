import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, Plus, Edit3, Trash2, ArrowLeftRight, Star, MapPin, Compass } from 'lucide-react';
import { skillAPI } from '../services/endpoints';
import { getErrorMessage } from '../services/api';
import { useMeta } from '../hooks/useMeta';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Avatar from '../components/Avatar';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import SkillModal from '../components/SkillModal';
import RequestModal from '../components/RequestModal';

const ExploreSkillsPage = () => {
  const { user } = useAuth();
  const { categories, proficiencyLevels } = useMeta();
  const toast = useToast();
  const [searchParams] = useSearchParams();

  const [scope, setScope] = useState('community');
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'All');
  const [type, setType] = useState('all');
  const [proficiency, setProficiency] = useState('All');

  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [skillModal, setSkillModal] = useState({ open: false, skill: null });
  const [requestTarget, setRequestTarget] = useState(null);

  // Sync URL query params when navigating from Homepage categories or navbar search
  useEffect(() => {
    const qSearch = searchParams.get('search');
    const qCategory = searchParams.get('category');
    if (qSearch !== null) setSearch(qSearch);
    if (qCategory !== null) setCategory(qCategory || 'All');
  }, [searchParams]);

  const loadSkills = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (scope === 'mine') {
        params.mine = true;
      } else {
        params.excludeMe = true;
      }
      if (search.trim()) params.search = search.trim();
      if (category !== 'All') params.category = category;
      if (type !== 'all') params.type = type;
      if (proficiency !== 'All') params.proficiency = proficiency;

      const { data } = await skillAPI.getSkills(params);
      setSkills(data.skills || []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [scope, search, category, type, proficiency]);

  useEffect(() => {
    const timer = setTimeout(loadSkills, 250);
    return () => clearTimeout(timer);
  }, [loadSkills]);

  const handleDelete = async (skill) => {
    if (!window.confirm(`Delete "${skill.name}"?`)) return;
    try {
      await skillAPI.deleteSkill(skill._id);
      toast.success(`Deleted "${skill.name}".`);
      loadSkills();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Explore Skills</h1>
          <p className="text-sm text-muted mt-1">
            Discover skills offered by the community or manage your own teaching and learning lists.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => setSkillModal({ open: true, skill: null })}
        >
          <Plus size={16} /> Add Skill
        </button>
      </div>

      <div className="tabs">
        <button
          type="button"
          className={`tab-btn ${scope === 'community' ? 'active' : ''}`}
          onClick={() => setScope('community')}
        >
          Community Skills
        </button>
        <button
          type="button"
          className={`tab-btn ${scope === 'mine' ? 'active' : ''}`}
          onClick={() => setScope('mine')}
        >
          My Skills
        </button>
      </div>

      <div className="card mb-5" style={{ padding: '1rem 1.25rem' }}>
        <div className="filter-bar" style={{ marginBottom: 0 }}>
          <div className="search-input-wrap">
            <Search size={17} />
            <input
              type="text"
              className="form-input"
              placeholder="Search skills (e.g., Python, Excel, Figma)..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            className="form-select"
            style={{ width: 'auto', minWidth: 165 }}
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
            value={type}
            onChange={(e) => setType(e.target.value)}
          >
            <option value="all">Teach &amp; Learn</option>
            <option value="teach">Can Teach</option>
            <option value="learn">Want to Learn</option>
          </select>

          <select
            className="form-select"
            style={{ width: 'auto', minWidth: 145 }}
            value={proficiency}
            onChange={(e) => setProficiency(e.target.value)}
          >
            <option value="All">All Levels</option>
            {proficiencyLevels.map((lvl) => (
              <option key={lvl} value={lvl}>
                {lvl}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <Loader message="Fetching skills..." />
      ) : skills.length === 0 ? (
        <EmptyState
          icon={Compass}
          title={scope === 'mine' ? 'No matching skills in your profile' : 'No community skills found'}
          description={
            scope === 'mine'
              ? 'Add skills you can teach and skills you want to learn to get matched with peers.'
              : 'Try broadening your search or category filter.'
          }
          action={
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setSkillModal({ open: true, skill: null })}
            >
              <Plus size={16} /> Add a Skill
            </button>
          }
        />
      ) : (
        <div className="cards-grid-3">
          {skills.map((skill) => {
            const isMine = skill.user?._id === user?._id || scope === 'mine';
            return (
              <div key={skill._id} className="card card-hover flex-col justify-between gap-3">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className={`badge ${skill.type === 'teach' ? 'badge-success' : 'badge-navy'}`}>
                      {skill.type === 'teach' ? 'Teaching' : 'Learning'}
                    </span>
                    <span className="badge badge-blue">{skill.proficiency}</span>
                  </div>

                  <Link to={`/skills/${skill._id}`}>
                    <h3 style={{ fontSize: '1.14rem', marginBottom: '0.25rem', color: '#223A5E' }}>
                      {skill.name}
                    </h3>
                  </Link>
                  <div className="text-xs font-semibold text-brand mb-2">{skill.category}</div>

                  {skill.description && (
                    <p className="text-sm text-secondary">{skill.description}</p>
                  )}
                </div>

                <div style={{ borderTop: '1px solid var(--pale-blue)', paddingTop: '0.88rem' }}>
                  {isMine ? (
                    <div className="flex items-center justify-between gap-2">
                      <Link to={`/skills/${skill._id}`} className="text-xs font-semibold text-brand">
                        View Details
                      </Link>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => setSkillModal({ open: true, skill })}
                        >
                          <Edit3 size={14} /> Edit
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDelete(skill)}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex-col gap-3">
                      <div className="flex items-center justify-between gap-2">
                        <Link
                          to={`/profile/${skill.user?._id}`}
                          className="flex items-center gap-2"
                          style={{ minWidth: 0 }}
                        >
                          <Avatar user={skill.user} size="sm" />
                          <div style={{ minWidth: 0 }}>
                            <div
                              className="text-sm font-semibold"
                              style={{
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                              }}
                            >
                              {skill.user?.name}
                            </div>
                            <div className="text-xs text-muted flex items-center gap-1">
                              <MapPin size={11} />
                              {skill.user?.location || 'Remote'}
                            </div>
                          </div>
                        </Link>
                        {skill.user?.reviewCount > 0 && (
                          <span className="text-xs font-semibold flex items-center gap-1" style={{ color: '#925414' }}>
                            <Star size={12} color="#925414" fill="#925414" />
                            {skill.user.averageRating}
                          </span>
                        )}
                      </div>

                      <div className="flex gap-2">
                        <Link to={`/skills/${skill._id}`} className="btn btn-secondary btn-sm">
                          Details
                        </Link>
                        {skill.type === 'teach' ? (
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
                            <ArrowLeftRight size={14} /> Request Swap
                          </button>
                        ) : (
                          <Link
                            to={`/profile/${skill.user?._id}`}
                            className="btn btn-navy btn-sm"
                            style={{ flex: 1 }}
                          >
                            View Profile
                          </Link>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <SkillModal
        open={skillModal.open}
        initialSkill={skillModal.skill}
        onClose={() => setSkillModal({ open: false, skill: null })}
        onSaved={loadSkills}
      />

      <RequestModal
        open={Boolean(requestTarget)}
        receiver={requestTarget?.receiver}
        defaultRequestedSkillId={requestTarget?.requestedSkillId}
        onClose={() => setRequestTarget(null)}
      />
    </div>
  );
};

export default ExploreSkillsPage;
