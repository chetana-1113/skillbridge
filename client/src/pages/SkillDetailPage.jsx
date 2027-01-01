import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowLeftRight,
  MapPin,
  Star,
  Clock,
  Edit3,
  Trash2,
  BookOpen,
  GraduationCap,
} from 'lucide-react';
import { skillAPI, userAPI } from '../services/endpoints';
import { getErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { formatDate } from '../utils/formatters';
import Avatar from '../components/Avatar';
import Loader from '../components/Loader';
import StarRating from '../components/StarRating';
import SkillModal from '../components/SkillModal';
import RequestModal from '../components/RequestModal';

const SkillDetailPage = () => {
  const { id } = useParams();
  const { user: currentUser } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [skill, setSkill] = useState(null);
  const [ownerData, setOwnerData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [editOpen, setEditOpen] = useState(false);
  const [requestOpen, setRequestOpen] = useState(false);

  const loadSkill = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      // Retrieve skill from the existing GET /api/skills endpoint (no backend changes needed)
      const { data } = await skillAPI.getSkills();
      const found = (data.skills || []).find((s) => s._id === id);

      if (!found) {
        setError('This skill listing could not be found.');
        setSkill(null);
        return;
      }

      setSkill(found);

      if (found.user?._id) {
        const profileRes = await userAPI.getUserById(found.user._id);
        setOwnerData(profileRes.data);
      }
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadSkill();
  }, [loadSkill]);

  const handleDelete = async () => {
    if (!skill || !window.confirm(`Delete "${skill.name}"?`)) return;
    try {
      await skillAPI.deleteSkill(skill._id);
      toast.success(`Deleted "${skill.name}".`);
      navigate('/explore');
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (loading) return <Loader message="Loading skill details..." />;
  if (error || !skill) {
    return (
      <div>
        <Link to="/explore" className="btn btn-secondary btn-sm mb-4">
          <ArrowLeft size={15} /> Back to Explore Skills
        </Link>
        <div className="alert alert-error">{error || 'Skill not found.'}</div>
      </div>
    );
  }

  const isMine = skill.user?._id === currentUser?._id;
  const owner = ownerData?.user || skill.user;
  const otherSkills = (ownerData?.skills || []).filter((s) => s._id !== skill._id);
  const reviews = ownerData?.reviews || [];

  return (
    <div>
      <div className="mb-4">
        <Link to="/explore" className="btn btn-secondary btn-sm">
          <ArrowLeft size={15} /> Back to Explore Skills
        </Link>
      </div>

      <div className="dashboard-grid" style={{ alignItems: 'start' }}>
        {/* Main Skill Card */}
        <div className="flex-col gap-5">
          <div className="card" style={{ padding: '1.85rem' }}>
            <div className="flex items-center justify-between flex-wrap gap-2 mb-3">
              <div className="flex items-center gap-2 flex-wrap">
                <span className={`badge ${skill.type === 'teach' ? 'badge-success' : 'badge-navy'}`}>
                  {skill.type === 'teach' ? (
                    <>
                      <GraduationCap size={13} /> Offered to Teach
                    </>
                  ) : (
                    <>
                      <BookOpen size={13} /> Wanted to Learn
                    </>
                  )}
                </span>
                <span className="badge badge-blue">{skill.category}</span>
                <span className="badge badge-sky">{skill.proficiency}</span>
              </div>
              <span className="text-xs text-muted">Added {formatDate(skill.createdAt)}</span>
            </div>

            <h1 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '0.85rem' }}>
              {skill.name}
            </h1>

            <p className="text-secondary" style={{ fontSize: '1rem', marginBottom: '1.5rem' }}>
              {skill.description ||
                'No additional description provided yet. Send an exchange request or view the member profile to discuss learning goals and schedule.'}
            </p>

            <div className="flex gap-3 flex-wrap" style={{ borderTop: '1px solid var(--pale-blue)', paddingTop: '1.15rem' }}>
              {isMine ? (
                <>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => setEditOpen(true)}
                  >
                    <Edit3 size={16} /> Edit Skill
                  </button>
                  <button type="button" className="btn btn-danger" onClick={handleDelete}>
                    <Trash2 size={16} /> Delete Skill
                  </button>
                </>
              ) : skill.type === 'teach' ? (
                <>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => setRequestOpen(true)}
                  >
                    <ArrowLeftRight size={16} /> Request Exchange
                  </button>
                  <Link to={`/profile/${owner?._id}`} className="btn btn-secondary">
                    View Full Profile
                  </Link>
                </>
              ) : (
                <Link to={`/profile/${owner?._id}`} className="btn btn-primary">
                  View Member Profile
                </Link>
              )}
            </div>
          </div>

          {/* Member Reviews */}
          <div className="card">
            <h2 className="card-title mb-3">Reviews for {owner?.name} ({reviews.length})</h2>
            {reviews.length === 0 ? (
              <p className="text-sm text-muted">No peer reviews received yet.</p>
            ) : (
              <div className="flex-col gap-3">
                {reviews.slice(0, 4).map((review) => (
                  <div
                    key={review._id}
                    style={{
                      background: 'var(--off-white)',
                      border: '1px solid var(--pale-blue)',
                      borderRadius: 'var(--radius-md)',
                      padding: '0.95rem',
                    }}
                  >
                    <div className="flex items-center justify-between flex-wrap gap-2 mb-1">
                      <span className="text-sm font-bold">{review.reviewer?.name}</span>
                      <StarRating value={review.rating} size={14} />
                    </div>
                    <p className="text-sm text-secondary">{review.comment}</p>
                    <div className="text-xs text-muted mt-1">{formatDate(review.createdAt)}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Owner Sidebar Card */}
        <div className="flex-col gap-5">
          <div className="card">
            <div className="flex items-center gap-3 mb-3">
              <Avatar user={owner} size="lg" />
              <div>
                <h2 style={{ fontSize: '1.15rem' }}>{owner?.name}</h2>
                <div className="text-xs text-muted flex items-center gap-1 mt-1">
                  <MapPin size={12} /> {owner?.location || 'Remote'}
                </div>
                {owner?.reviewCount > 0 && (
                  <div className="text-xs font-semibold flex items-center gap-1 mt-1" style={{ color: '#925414' }}>
                    <Star size={12} fill="#925414" /> {owner.averageRating} ({owner.reviewCount} review{owner.reviewCount > 1 ? 's' : ''})
                  </div>
                )}
              </div>
            </div>

            {owner?.bio && <p className="text-sm text-secondary mb-3">{owner.bio}</p>}

            <div className="text-xs font-semibold text-muted flex items-center gap-1 mb-2">
              <Clock size={13} /> AVAILABILITY
            </div>
            <div className="flex flex-wrap gap-1 mb-4">
              {owner?.availability?.length > 0 ? (
                owner.availability.map((slot) => (
                  <span key={slot} className="badge badge-blue">
                    {slot}
                  </span>
                ))
              ) : (
                <span className="text-xs text-muted">Not specified</span>
              )}
            </div>

            <Link to={`/profile/${owner?._id}`} className="btn btn-secondary w-full btn-sm">
              Open Profile
            </Link>
          </div>

          {otherSkills.length > 0 && (
            <div className="card">
              <h3 className="card-title mb-3">More Skills from {owner?.name?.split(' ')[0]}</h3>
              <div className="flex-col gap-2">
                {otherSkills.slice(0, 5).map((s) => (
                  <Link
                    key={s._id}
                    to={`/skills/${s._id}`}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '0.65rem 0.85rem',
                      background: 'var(--off-white)',
                      border: '1px solid var(--pale-blue)',
                      borderRadius: 'var(--radius-sm)',
                    }}
                  >
                    <div>
                      <div className="text-sm font-semibold">{s.name}</div>
                      <div className="text-xs text-muted">{s.category}</div>
                    </div>
                    <span className={`badge ${s.type === 'teach' ? 'badge-success' : 'badge-navy'}`}>
                      {s.type === 'teach' ? 'Teach' : 'Learn'}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <SkillModal
        open={editOpen}
        initialSkill={skill}
        onClose={() => setEditOpen(false)}
        onSaved={loadSkill}
      />

      <RequestModal
        open={requestOpen}
        receiver={owner}
        defaultRequestedSkillId={skill._id}
        onClose={() => setRequestOpen(false)}
      />
    </div>
  );
};

export default SkillDetailPage;
