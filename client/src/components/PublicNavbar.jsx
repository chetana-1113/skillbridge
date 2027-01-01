import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  GraduationCap,
  Search,
  Menu,
  X,
  LayoutDashboard,
  User,
  Settings,
  ShieldCheck,
  LogOut,
  ChevronDown,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Avatar from './Avatar';

const PublicNavbar = () => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const onClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    setSearchOpen(false);
    setMobileOpen(false);
    navigate(q ? `/explore?search=${encodeURIComponent(q)}` : '/explore');
  };

  const handleLogout = () => {
    setMenuOpen(false);
    setMobileOpen(false);
    logout();
    toast.info('You have been logged out.');
    navigate('/');
  };

  const navLinks = [
    { to: '/', label: 'Home', end: true },
    { to: '/explore', label: 'Explore Skills' },
    { to: '/dashboard', label: 'Dashboard' },
    { to: '/about', label: 'About' },
    { to: '/contact', label: 'Contact' },
  ];

  return (
    <header className="public-nav">
      <div className="container public-nav-inner">
        <Link to="/" className="brand-logo" onClick={() => setMobileOpen(false)}>
          <span className="brand-icon">
            <GraduationCap size={21} />
          </span>
          <span>SkillBridge</span>
        </Link>

        <nav className="public-nav-links" aria-label="Main navigation">
          {navLinks.map(({ to, label, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) => `public-nav-link ${isActive ? 'active' : ''}`}
            >
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {/* Search toggle / form */}
          {searchOpen ? (
            <form onSubmit={handleSearchSubmit} className="nav-search-form">
              <Search size={15} color="#4D79A8" />
              <input
                type="text"
                placeholder="Search skills..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                autoFocus
              />
              <button
                type="button"
                className="icon-btn"
                style={{ width: 28, height: 28, border: 'none', background: 'transparent' }}
                onClick={() => setSearchOpen(false)}
                aria-label="Close search"
              >
                <X size={15} />
              </button>
            </form>
          ) : (
            <button
              type="button"
              className="icon-btn"
              onClick={() => setSearchOpen(true)}
              aria-label="Search skills"
              title="Search skills"
            >
              <Search size={17} />
            </button>
          )}

          {/* User Profile Menu or Auth CTAs */}
          {isAuthenticated ? (
            <div className="profile-menu-wrap" ref={menuRef}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                style={{ padding: '0.28rem 0.65rem 0.28rem 0.3rem', borderRadius: '999px' }}
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-expanded={menuOpen}
              >
                <Avatar user={user} size="sm" />
                <span className="text-sm font-semibold" style={{ maxWidth: 100, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {user?.name?.split(' ')[0]}
                </span>
                <ChevronDown size={14} />
              </button>

              {menuOpen && (
                <div className="profile-dropdown">
                  <div className="profile-dropdown-header">
                    <div className="text-sm font-bold">{user?.name}</div>
                    <div className="text-xs text-muted">{user?.email}</div>
                  </div>
                  <Link
                    to="/dashboard"
                    className="profile-dropdown-item"
                    onClick={() => setMenuOpen(false)}
                  >
                    <LayoutDashboard size={15} /> Dashboard
                  </Link>
                  <Link
                    to="/profile"
                    className="profile-dropdown-item"
                    onClick={() => setMenuOpen(false)}
                  >
                    <User size={15} /> My Profile
                  </Link>
                  <Link
                    to="/profile/edit"
                    className="profile-dropdown-item"
                    onClick={() => setMenuOpen(false)}
                  >
                    <Settings size={15} /> Edit Profile
                  </Link>
                  {isAdmin && (
                    <Link
                      to="/admin"
                      className="profile-dropdown-item"
                      onClick={() => setMenuOpen(false)}
                    >
                      <ShieldCheck size={15} /> Admin Panel
                    </Link>
                  )}
                  <button
                    type="button"
                    className="profile-dropdown-item"
                    style={{ color: 'var(--danger)' }}
                    onClick={handleLogout}
                  >
                    <LogOut size={15} /> Log Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link to="/login" className="btn btn-ghost btn-sm">
                Log In
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                Join SkillBridge
              </Link>
            </div>
          )}

          <button
            type="button"
            className="icon-btn public-mobile-btn"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X size={19} /> : <Menu size={19} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="public-mobile-drawer">
          <form onSubmit={handleSearchSubmit} className="flex gap-2 mb-2">
            <input
              type="text"
              className="form-input"
              placeholder="Search skills..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <button type="submit" className="btn btn-primary btn-sm">
              Search
            </button>
          </form>
          {navLinks.map(({ to, label, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) => `public-nav-link ${isActive ? 'active' : ''}`}
              onClick={() => setMobileOpen(false)}
            >
              {label}
            </NavLink>
          ))}
        </div>
      )}
    </header>
  );
};

export default PublicNavbar;
