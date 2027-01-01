import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Save, Upload, Trash2, ArrowLeft } from 'lucide-react';
import { userAPI } from '../services/endpoints';
import { getErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useMeta } from '../hooks/useMeta';
import Avatar from '../components/Avatar';
import Loader from '../components/Loader';

const EditProfilePage = () => {
  const { updateUserState } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const { proficiencyLevels, availabilitySlots } = useMeta();
  const fileInputRef = useRef(null);

  const [form, setForm] = useState({
    name: '',
    location: '',
    bio: '',
    experienceLevel: 'Beginner',
    availability: [],
  });
  const [currentAvatar, setCurrentAvatar] = useState('');
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState('');
  const [removeAvatar, setRemoveAvatar] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    userAPI
      .getMyProfile()
      .then(({ data }) => {
        const u = data.user;
        setForm({
          name: u.name || '',
          location: u.location || '',
          bio: u.bio || '',
          experienceLevel: u.experienceLevel || 'Beginner',
          availability: u.availability || [],
        });
        setCurrentAvatar(u.avatar || '');
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  const toggleSlot = (slot) => {
    setForm((prev) => ({
      ...prev,
      availability: prev.availability.includes(slot)
        ? prev.availability.filter((s) => s !== slot)
        : [...prev.availability, slot],
    }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.type)) {
      toast.error('Please choose a JPEG, PNG, WebP, or GIF image.');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      toast.error('Image must be 2 MB or smaller.');
      return;
    }

    setAvatarFile(file);
    setRemoveAvatar(false);
    setAvatarPreview(URL.createObjectURL(file));
  };

  const handleRemoveAvatar = () => {
    setAvatarFile(null);
    setAvatarPreview('');
    setCurrentAvatar('');
    setRemoveAvatar(true);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.name.trim().length < 2) {
      setError('Name must be at least 2 characters.');
      return;
    }

    setSaving(true);
    try {
      const formData = new FormData();
      formData.append('name', form.name.trim());
      formData.append('location', form.location.trim());
      formData.append('bio', form.bio.trim());
      formData.append('experienceLevel', form.experienceLevel);
      formData.append('availability', JSON.stringify(form.availability));
      if (avatarFile) {
        formData.append('avatar', avatarFile);
      } else if (removeAvatar) {
        formData.append('removeAvatar', 'true');
      }

      const { data } = await userAPI.updateMyProfile(formData, true);
      updateUserState(data.user);
      toast.success('Profile updated successfully!');
      navigate('/profile');
    } catch (err) {
      const msg = getErrorMessage(err);
      setError(msg);
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loader message="Loading your profile settings..." />;

  const previewUser = {
    name: form.name || 'User',
    avatar: avatarPreview || currentAvatar,
  };

  return (
    <div style={{ maxWidth: 780, margin: '0 auto' }}>
      <div className="page-header">
        <div>
          <h1>Edit Profile</h1>
          <p className="text-sm text-muted mt-1">
            Update your profile details, picture, bio, experience level, and availability.
          </p>
        </div>
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => navigate('/profile')}>
          <ArrowLeft size={15} /> Back to Profile
        </button>
      </div>

      <div className="card">
        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          {/* Avatar Upload */}
          <div className="flex items-center gap-4 flex-wrap mb-6 pb-4" style={{ borderBottom: '1px solid var(--border)', paddingBottom: '1.25rem' }}>
            <Avatar user={previewUser} size="xl" />
            <div>
              <div className="font-semibold text-sm mb-1">Profile Picture</div>
              <p className="text-xs text-muted mb-3">
                JPEG, PNG, WebP, or GIF • Max 2 MB • Saved securely in MongoDB
              </p>
              <div className="flex gap-2 flex-wrap">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={handleFileChange}
                  style={{ display: 'none' }}
                />
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload size={14} /> Upload Photo
                </button>
                {(previewUser.avatar) && (
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={handleRemoveAvatar}
                  >
                    <Trash2 size={14} /> Remove
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Full Name *</label>
              <input
                type="text"
                className="form-input"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Location</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g., Bengaluru, India"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Overall Experience Level</label>
            <select
              className="form-select"
              value={form.experienceLevel}
              onChange={(e) => setForm({ ...form, experienceLevel: e.target.value })}
            >
              {proficiencyLevels.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Bio</label>
            <textarea
              className="form-textarea"
              placeholder="Tell peers about your background, teaching style, and learning goals..."
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              maxLength={500}
            />
            <span className="text-xs text-muted">{form.bio.length}/500 characters</span>
          </div>

          <div className="form-group">
            <label className="form-label">Preferred Availability</label>
            <p className="text-xs text-muted mb-2">
              Shared availability slots boost your compatibility score in skill matching.
            </p>
            <div className="chip-grid">
              {availabilitySlots.map((slot) => {
                const selected = form.availability.includes(slot);
                return (
                  <button
                    key={slot}
                    type="button"
                    className={`chip-toggle ${selected ? 'selected' : ''}`}
                    onClick={() => toggleSlot(slot)}
                  >
                    {slot}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex justify-between gap-3 mt-6">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => navigate('/profile')}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              <Save size={16} />
              {saving ? 'Saving Changes...' : 'Save Profile'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditProfilePage;
