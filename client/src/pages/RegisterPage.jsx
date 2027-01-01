import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GraduationCap, UserPlus, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useMeta } from '../hooks/useMeta';
import { getErrorMessage } from '../services/api';
import PublicNavbar from '../components/PublicNavbar';

const RegisterPage = () => {
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const { proficiencyLevels } = useMeta();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    location: '',
    experienceLevel: 'Beginner',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.name.trim().length < 2) {
      setError('Please enter your full name (at least 2 characters).');
      return;
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      await register({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        location: form.location.trim(),
        experienceLevel: form.experienceLevel,
      });
      toast.success('Welcome to SkillBridge! Your account has been created.');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      const msg = getErrorMessage(err);
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <PublicNavbar />
      <div className="auth-page-wrap">
        <div className="auth-side">
          <div className="brand-logo light">
            <span className="brand-icon light">
              <GraduationCap size={21} />
            </span>
            <span>SkillBridge</span>
          </div>

          <div>
            <h2>Turn the skills you already have into skills you want to learn.</h2>
            <p style={{ color: '#D0E1F2', marginBottom: '2rem', maxWidth: 420 }}>
              Join learners exchanging coding, data analytics, UI/UX design, communication, and
              business skills directly.
            </p>
            <div className="flex-col gap-3" style={{ color: '#F3F8FD', fontSize: '0.94rem' }}>
              <div className="flex items-center gap-2">
                <CheckCircle2 size={18} color="#9FC0E3" /> Personalized mutual skill matching
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 size={18} color="#9FC0E3" /> Schedule real learning sessions
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 size={18} color="#9FC0E3" /> Transparent ratings and peer feedback
              </div>
            </div>
          </div>

          <p className="text-xs" style={{ color: '#9FC0E3' }}>
            Secured with bcrypt password hashing and JWT authentication.
          </p>
        </div>

        <div className="auth-form-panel">
          <div className="auth-card">
            <div className="mb-4">
              <h1 style={{ fontSize: '1.65rem', fontWeight: 800 }}>Join SkillBridge</h1>
              <p className="text-sm text-muted mt-1">
                Create your account and start building your skill profile.
              </p>
            </div>

            {error && <div className="alert alert-error">{error}</div>}

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Full Name *</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g., Aarav Sharma"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Email Address *</label>
                <input
                  type="email"
                  className="form-input"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Location</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="City, Country"
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Experience Level</label>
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
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Password *</label>
                  <input
                    type="password"
                    className="form-input"
                    placeholder="Min. 6 characters"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Confirm Password *</label>
                  <input
                    type="password"
                    className="form-input"
                    placeholder="Repeat password"
                    value={form.confirmPassword}
                    onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-primary w-full mt-2"
                disabled={submitting}
              >
                <UserPlus size={17} />
                {submitting ? 'Creating Account...' : 'Create Account'}
              </button>
            </form>

            <p className="text-sm text-secondary mt-4" style={{ textAlign: 'center' }}>
              Already have an account?{' '}
              <Link to="/login" className="text-brand font-semibold">
                Log in here
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
