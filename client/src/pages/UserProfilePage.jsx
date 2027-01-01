import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  MapPin,
  Clock,
  Edit3,
  Plus,
  Trash2,
  GraduationCap,
  BookOpen,
  ArrowLeftRight,
  Star,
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

const UserProfilePage = () => {
  const { id } = useParams();
  const { user: currentUser } = useAuth();
  const toast = useToast();

  const isOwnProfile = !id || id === currentUser?._id;

  const [profile, setProfile] = useState(null);
  const [teachingSkills, setTeachingSkills] = useState([]);
  const [learningSkills, setLearningSkills] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [skillModal, setSkillModal] = useState({ open: false, skill: null, type: 'teach' });
  const [requestOpen, setRequestOpen] = useState(false);

  const loadProfile = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = isOwnProfile
        ? await userAPI.getMyProfile()
        : await userAPI.getUserById(id);
      setProfile(res.data.user);
      setTeachingSkills(res.data.teachingSkills || []);
      setLearningSkills(res.data.learningSkills || []);
      setReviews(res.data.reviews || []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [id, isOwnProfile]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const handleDeleteSkill = async (skill) => {
    if (!window.confirm(`Delete "${skill.name}" from your profile?`)) return;
    try {
      await skillAPI.deleteSkill(skill._id);
      toast.success(`Removed "${skill.name}".`);
      loadProfile();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (loading) return <Loader message="Loading profile..." />;
  if (error) return <div className="alert alert-error">{error}</div>;
  if (!profile) return null;

  const renderSkillCard = (skill) => (
    <div
      key={skill._id}
      style={{
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius-md)',
        padding: '1rem',
        background: 'var(--bg)',
      }}
    >
      <div className="flex items-center justify-between gap-2 mb-2">
        <div className="font-bold">{skill.name}</div>
        <span className={`badge ${skill.type === 'teach' ? 'badge-success' : 'badge-navy'}`}>
          {skill.proficiency}
        </span>
      </div>
      <div className="flex items-center justify-between gap-2">
        <span className="badge badge-neutral">{skill.category}</span>
        {isOwnProfile && (
          <div className="flex gap-1">
            <button
              type="button"
              className="icon-btn"
              style={{ width: 30, height: 30 }}
              title="Edit skill"
              onClick={() => setSkillModal({ open: true, skill, type: skill.type })}
            >
              <Edit3 size={14} />
            </button>
            <button
              type="button"
              className="icon-btn"
              style={{ width: 30, height: 30, color: 'var(--danger)' }}
              title="Delete skill"
              onClick={() => handleDeleteSkill(skill)}
            >
              <Trash2 size={14} />
            </button>
          </div>
        )}
      </div>
      {skill.description && <p className="text-xs text-secondary mt-2">{skill.description}</p>}
    </div>
  );

  return (
    <div>
      {/* Profile Header Card */}
      <div className="card mb-6">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-4 flex-wrap">
            <Avatar user={profile} size="xl" />
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 style={{ fontSize: '1.6rem', fontWeight: 800 }}>{profile.name}</h1>
                <span className="badge badge-navy">{profile.experienceLevel}</span>
                {profile.role === 'admin' && <span className="badge badge-navy">Admin</span>}
              </div>

              <div className="flex items-center gap-4 flex-wrap mt-2 text-sm text-secondary">
                <span className="flex items-center gap-1">
                  <MapPin size={15} /> {profile.location || 'Location not set'}
                </span>
                <span className="flex items-center gap-1">
                  <Star size={15} color="#f59e0b" fill="#f59e0b" />
                  {profile.reviewCount > 0
                    ? `${profile.averageRating} (${profile.reviewCount} review${
                        profile.reviewCount > 1 ? 's' : ''
                      })`
                    : 'No reviews yet'}
                </span>
              </div>

              {profile.bio && (
                <p className="text-sm text-secondary mt-3" style={{ maxWidth: 680 }}>
                  {profile.bio}
                </p>
              )}
            </div>
          </div>

          <div className="flex gap-2 flex-wrap">
            {isOwnProfile ? (
              <Link to="/profile/edit" className="btn btn-secondary">
                <Edit3 size={16} /> Edit Profile
              </Link>
            ) : (
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setRequestOpen(true)}
              >
                <ArrowLeftRight size={16} /> Send Exchange Request
              </button>
            )}
          </div>
        </div>

        {/* Availability */}
        <div className="mt-4 pt-3" style={{ borderTop: '1px solid var(--border)', paddingTop: '1rem' }}>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-semibold text-muted flex items-center gap-1">
              <Clock size={14} /> AVAILABILITY:
            </span>
            {profile.availability?.length > 0 ? (
              profile.availability.map((slot) => (
                <span key={slot} className="badge badge-blue">
                  {slot}
                </span>
              ))
            ) : (
              <span className="text-xs text-muted">Not specified yet</span>
            )}
          </div>
        </div>
      </div>

      {/* Skills Split */}
      <div className="cards-grid-2 mb-6">
        <div className="card">
          <div className="card-header">
            <div className="flex items-center gap-2">
              <GraduationCap size={20} color="#059669" />
              <h2 className="card-title">Skills {isOwnProfile ? 'I Can Teach' : 'Offered'}</h2>
              <span className="badge badge-success">{teachingSkills.length}</span>
            </div>
            {isOwnProfile && (
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => setSkillModal({ open: true, skill: null, type: 'teach' })}
              >
                <Plus size={14} /> Add
              </button>
            )}
          </div>

          {teachingSkills.length === 0 ? (
            <p className="text-sm text-muted">No teaching skills added yet.</p>
          ) : (
            <div className="flex-col gap-3">{teachingSkills.map(renderSkillCard)}</div>
          )}
        </div>

        <div className="card">
          <div className="card-header">
            <div className="flex items-center gap-2">
              <BookOpen size={20} color="#4D79A8" />
              <h2 className="card-title">Skills {isOwnProfile ? 'I Want to Learn' : 'Sought'}</h2>
              <span className="badge badge-navy">{learningSkills.length}</span>
            </div>
            {isOwnProfile && (
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => setSkillModal({ open: true, skill: null, type: 'learn' })}
              >
                <Plus size={14} /> Add
              </button>
            )}
          </div>

          {learningSkills.length === 0 ? (
            <p className="text-sm text-muted">No learning skills added yet.</p>
          ) : (
            <div className="flex-col gap-3">{learningSkills.map(renderSkillCard)}</div>
          )}
        </div>
      </div>

      {/* Reviews */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Peer Reviews ({reviews.length})</h2>
          {isOwnProfile && (
            <Link to="/reviews" className="text-sm text-brand font-semibold">
              Manage Reviews
            </Link>
          )}
        </div>
        {reviews.length === 0 ? (
          <p className="text-sm text-muted">No peer reviews received yet.</p>
        ) : (
          <div className="flex-col gap-3">
            {reviews.map((review) => (
              <div
                key={review._id}
                style={{
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-md)',
                  padding: '1rem',
                }}
              >
                <div className="flex items-center justify-between flex-wrap gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <Avatar user={review.reviewer} size="sm" />
                    <div>
                      <div className="text-sm font-bold">{review.reviewer?.name}</div>
                      <div className="text-xs text-muted">{formatDate(review.createdAt)}</div>
                    </div>
                  </div>
                  <StarRating value={review.rating} size={16} />
                </div>
                <p className="text-sm text-secondary">{review.comment}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      <SkillModal
        open={skillModal.open}
        initialSkill={skillModal.skill}
        defaultType={skillModal.type}
        onClose={() => setSkillModal({ open: false, skill: null, type: 'teach' })}
        onSaved={loadProfile}
      />

      <RequestModal
        open={requestOpen}
        receiver={profile}
        onClose={() => setRequestOpen(false)}
      />
    </div>
  );
};

export default UserProfilePage;
