import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { GraduationCap, LogIn, ShieldCheck, Sparkles, ArrowLeftRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getErrorMessage } from '../services/api';
import PublicNavbar from '../components/PublicNavbar';

const LoginPage = () => {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname || '/dashboard';

  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const user = await login({
        email: form.email.trim(),
        password: form.password,
      });
      toast.success(`Welcome back, ${user.name.split(' ')[0]}!`);
      navigate(redirectTo, { replace: true });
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
            <h2>Welcome back to your learning community.</h2>
            <p style={{ color: '#D0E1F2', marginBottom: '2rem', maxWidth: 420 }}>
              Check your latest skill matches, manage exchange requests, and join your scheduled
              learning sessions.
            </p>
            <div className="flex-col gap-3" style={{ color: '#F3F8FD', fontSize: '0.94rem' }}>
              <div className="flex items-center gap-2">
                <Sparkles size={18} color="#9FC0E3" /> Real-time compatibility calculation
              </div>
              <div className="flex items-center gap-2">
                <ArrowLeftRight size={18} color="#9FC0E3" /> Track sent, received &amp; completed swaps
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck size={18} color="#9FC0E3" /> Persistent sessions with JWT tokens
              </div>
            </div>
          </div>

          <p className="text-xs" style={{ color: '#9FC0E3' }}>
            SkillBridge · Exchange Skills. Build Connections.
          </p>
        </div>

        <div className="auth-form-panel">
          <div className="auth-card">
            <div className="mb-4">
              <h1 style={{ fontSize: '1.65rem', fontWeight: 800 }}>Log In to SkillBridge</h1>
              <p className="text-sm text-muted mt-1">
                Enter your email and password to access your dashboard.
              </p>
            </div>

            {error && <div className="alert alert-error">{error}</div>}

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input
                  type="email"
                  className="form-input"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Password</label>
                <input
                  type="password"
                  className="form-input"
                  placeholder="Enter your password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  required
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary w-full mt-2"
                disabled={submitting}
              >
                <LogIn size={17} />
                {submitting ? 'Signing In...' : 'Log In'}
              </button>
            </form>

            <p className="text-sm text-secondary mt-4" style={{ textAlign: 'center' }}>
              New to SkillBridge?{' '}
              <Link to="/register" className="text-brand font-semibold">
                Join SkillBridge
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
