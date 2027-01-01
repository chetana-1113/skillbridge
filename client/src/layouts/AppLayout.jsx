import { useState } from 'react';
import { NavLink, Link, useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Compass,
  Sparkles,
  ArrowLeftRight,
  Calendar,
  Star,
  User,
  Settings,
  ShieldCheck,
  LogOut,
  Menu,
  X,
  GraduationCap,
  Home,
  Search,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Avatar from '../components/Avatar';

const PAGE_TITLES = {
  '/dashboard': 'Dashboard',
  '/explore': 'Explore Skills',
  '/matches': 'Skill Matching',
  '/requests': 'Exchange Requests',
  '/sessions': 'Learning Sessions',
  '/reviews': 'Reviews & Ratings',
  '/profile': 'My Profile',
  '/profile/edit': 'Edit Profile',
  '/admin': 'Admin Dashboard',
};

const AppLayout = ({ children }) => {
  const { user, isAdmin, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [quickSearch, setQuickSearch] = useState('');

  const handleLogout = () => {
    logout();
    toast.info('You have been logged out.');
    navigate('/');
  };

  const handleQuickSearch = (e) => {
    e.preventDefault();
    const q = quickSearch.trim();
    navigate(q ? `/explore?search=${encodeURIComponent(q)}` : '/explore');
    setQuickSearch('');
  };

  const navItems = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/explore', label: 'Explore Skills', icon: Compass },
    { to: '/matches', label: 'Skill Matches', icon: Sparkles },
    { to: '/requests', label: 'Exchange Requests', icon: ArrowLeftRight },
    { to: '/sessions', label: 'Learning Sessions', icon: Calendar },
    { to: '/reviews', label: 'Reviews & Ratings', icon: Star },
  ];

  const profileItems = [
    { to: '/profile', label: 'My Profile', icon: User, end: true },
    { to: '/profile/edit', label: 'Edit Profile', icon: Settings },
    { to: '/', label: 'Public Home', icon: Home, end: true },
  ];

  const currentTitle =
    PAGE_TITLES[location.pathname] ||
    (location.pathname.startsWith('/profile/')
      ? 'User Profile'
      : location.pathname.startsWith('/skills/')
      ? 'Skill Details'
      : 'SkillBridge');

  return (
    <div className="app-shell">
      <div
        className={`sidebar-overlay ${sidebarOpen ? 'open' : ''}`}
        onClick={() => setSidebarOpen(false)}
      />

      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <Link to="/" className="brand-logo light" onClick={() => setSidebarOpen(false)}>
            <span className="brand-icon light">
              <GraduationCap size={20} />
            </span>
            <span>SkillBridge</span>
          </Link>
          <button
            className="mobile-menu-btn icon-btn"
            style={{ background: 'transparent', borderColor: 'rgba(208,225,242,0.3)', color: '#fff' }}
            onClick={() => setSidebarOpen(false)}
            aria-label="Close navigation"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="sidebar-nav">
          <div className="sidebar-section-label">Workspace</div>
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            >
              <Icon size={18} />
              <span>{label}</span>
            </NavLink>
          ))}

          <div className="sidebar-section-label">Account</div>
          {profileItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            >
              <Icon size={18} />
              <span>{label}</span>
            </NavLink>
          ))}

          {isAdmin && (
            <>
              <div className="sidebar-section-label">Administration</div>
              <NavLink
                to="/admin"
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
              >
                <ShieldCheck size={18} />
                <span>Admin Panel</span>
              </NavLink>
            </>
          )}
        </nav>

        <div className="sidebar-footer">
          <div className="flex items-center gap-3 mb-3">
            <Avatar user={user} size="sm" />
            <div style={{ minWidth: 0 }}>
              <div
                className="text-sm font-semibold"
                style={{
                  color: '#FFFFFF',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {user?.name}
              </div>
              <div
                className="text-xs"
                style={{
                  color: '#9FC0E3',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {user?.role === 'admin' ? 'Administrator' : user?.experienceLevel || 'Member'}
              </div>
            </div>
          </div>
          <button
            type="button"
            className="btn btn-sm w-full"
            style={{
              background: 'rgba(208, 225, 242, 0.14)',
              borderColor: 'rgba(208, 225, 242, 0.28)',
              color: '#FFFFFF',
            }}
            onClick={handleLogout}
          >
            <LogOut size={15} />
            Log Out
          </button>
        </div>
      </aside>

      <div className="app-main">
        <header className="topbar">
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="mobile-menu-btn icon-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation"
            >
              <Menu size={19} />
            </button>
            <span className="font-bold" style={{ fontSize: '1.08rem', color: '#223A5E' }}>
              {currentTitle}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <form onSubmit={handleQuickSearch} className="nav-search-form">
              <Search size={15} color="#4D79A8" />
              <input
                type="text"
                placeholder="Search skills..."
                value={quickSearch}
                onChange={(e) => setQuickSearch(e.target.value)}
              />
            </form>
            <Link to="/matches" className="btn btn-primary btn-sm">
              <Sparkles size={15} />
              Find Matches
            </Link>
            <Link to="/profile" className="flex items-center gap-2" title="My Profile">
              <Avatar user={user} size="sm" />
            </Link>
          </div>
        </header>

        <main className="page-content">{children}</main>
      </div>
    </div>
  );
};

export default AppLayout;
