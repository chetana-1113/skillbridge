import { useCallback, useEffect, useState } from 'react';
import {
  Users,
  BookOpen,
  ArrowLeftRight,
  Calendar,
  Star,
  ShieldCheck,
  Search,
  UserX,
  UserCheck,
} from 'lucide-react';
import { adminAPI } from '../services/endpoints';
import { getErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { formatDate, getStatusBadgeClass } from '../utils/formatters';
import Avatar from '../components/Avatar';
import Loader from '../components/Loader';

const AdminDashboardPage = () => {
  const { user: currentAdmin } = useAuth();
  const toast = useToast();

  const [tab, setTab] = useState('overview'); // overview | users | skills | requests
  const [dashboard, setDashboard] = useState(null);
  const [users, setUsers] = useState([]);
  const [skills, setSkills] = useState([]);
  const [requests, setRequests] = useState([]);
  const [userSearch, setUserSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [dashRes, usersRes, skillsRes, reqRes] = await Promise.all([
        adminAPI.getDashboard(),
        adminAPI.getUsers(userSearch.trim() ? { search: userSearch.trim() } : undefined),
        adminAPI.getSkills(),
        adminAPI.getRequests(),
      ]);
      setDashboard(dashRes.data);
      setUsers(usersRes.data.users || []);
      setSkills(skillsRes.data.skills || []);
      setRequests(reqRes.data.requests || []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [userSearch]);

  useEffect(() => {
    const timer = setTimeout(loadData, 200);
    return () => clearTimeout(timer);
  }, [loadData]);

  const handleToggleUser = async (targetUser) => {
    const nextState = !targetUser.isActive;
    const actionLabel = nextState ? 'reactivate' : 'deactivate';
    if (!window.confirm(`Are you sure you want to ${actionLabel} ${targetUser.name}?`)) return;

    try {
      const { data } = await adminAPI.updateUserStatus(targetUser._id, nextState);
      toast.success(data.message);
      loadData();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (loading && !dashboard) return <Loader message="Loading admin dashboard..." />;

  const stats = dashboard?.stats || {};
  const topCategories = dashboard?.topCategories || [];
  const maxCatCount = topCategories[0]?.count || 1;

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="flex items-center gap-2">
            <h1>Admin Dashboard</h1>
            <span className="badge badge-navy">
              <ShieldCheck size={13} /> Protected
            </span>
          </div>
          <p className="text-sm text-muted mt-1">
            Platform analytics, user moderation, skill oversight, and exchange request logs.
          </p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {/* Top KPI Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div>
            <div className="stat-label">Registered Users</div>
            <div className="stat-value">{stats.totalUsers ?? 0}</div>
            <div className="text-xs text-muted mt-1">
              {stats.activeUsers ?? 0} active • {stats.inactiveUsers ?? 0} inactive
            </div>
          </div>
          <div className="stat-icon">
            <Users size={21} />
          </div>
        </div>

        <div className="stat-card">
          <div>
            <div className="stat-label">Total Skills</div>
            <div className="stat-value">{stats.totalSkills ?? 0}</div>
            <div className="text-xs text-muted mt-1">
              {stats.teachingSkills ?? 0} teach • {stats.learningSkills ?? 0} learn
            </div>
          </div>
          <div className="stat-icon">
            <BookOpen size={21} />
          </div>
        </div>

        <div className="stat-card">
          <div>
            <div className="stat-label">Exchange Requests</div>
            <div className="stat-value">{stats.totalRequests ?? 0}</div>
            <div className="text-xs text-muted mt-1">
              {stats.pendingRequests ?? 0} pending • {stats.completedRequests ?? 0} completed
            </div>
          </div>
          <div className="stat-icon">
            <ArrowLeftRight size={21} />
          </div>
        </div>

        <div className="stat-card">
          <div>
            <div className="stat-label">Sessions &amp; Reviews</div>
            <div className="stat-value">{stats.totalSessions ?? 0}</div>
            <div className="text-xs text-muted mt-1">{stats.totalReviews ?? 0} reviews submitted</div>
          </div>
          <div className="stat-icon">
            <Calendar size={21} />
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs">
        <button
          type="button"
          className={`tab-btn ${tab === 'overview' ? 'active' : ''}`}
          onClick={() => setTab('overview')}
        >
          Overview
        </button>
        <button
          type="button"
          className={`tab-btn ${tab === 'users' ? 'active' : ''}`}
          onClick={() => setTab('users')}
        >
          Users ({users.length})
        </button>
        <button
          type="button"
          className={`tab-btn ${tab === 'skills' ? 'active' : ''}`}
          onClick={() => setTab('skills')}
        >
          Skills ({skills.length})
        </button>
        <button
          type="button"
          className={`tab-btn ${tab === 'requests' ? 'active' : ''}`}
          onClick={() => setTab('requests')}
        >
          Exchange Requests ({requests.length})
        </button>
      </div>

      {/* Overview Tab */}
      {tab === 'overview' && (
        <div className="cards-grid-2">
          <div className="card">
            <h2 className="card-title mb-4">Top Skill Categories</h2>
            {topCategories.length === 0 ? (
              <p className="text-sm text-muted">No skills registered yet.</p>
            ) : (
              <div className="flex-col gap-3">
                {topCategories.map((item) => (
                  <div key={item.category}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="font-medium">{item.category}</span>
                      <span className="text-muted font-semibold">{item.count}</span>
                    </div>
                    <div className="progress-track">
                      <div
                        className="progress-fill"
                        style={{ width: `${Math.round((item.count / maxCatCount) * 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="card">
            <h2 className="card-title mb-4">Recently Joined Users</h2>
            <div className="flex-col gap-3">
              {(dashboard?.recentUsers || []).map((u) => (
                <div key={u._id} className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <Avatar user={u} size="sm" />
                    <div>
                      <div className="text-sm font-semibold">{u.name}</div>
                      <div className="text-xs text-muted">{u.email}</div>
                    </div>
                  </div>
                  <span className={`badge ${u.isActive ? 'badge-success' : 'badge-danger'}`}>
                    {u.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Users Tab */}
      {tab === 'users' && (
        <div className="card">
          <div className="filter-bar">
            <div className="search-input-wrap">
              <Search size={17} />
              <input
                type="text"
                className="form-input"
                placeholder="Search users by name, email, or location..."
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Role</th>
                  <th>Skills</th>
                  <th>Rating</th>
                  <th>Status</th>
                  <th>Joined</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u._id}>
                    <td>
                      <div className="flex items-center gap-2">
                        <Avatar user={u} size="sm" />
                        <div>
                          <div className="font-semibold">{u.name}</div>
                          <div className="text-xs text-muted">{u.email}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className={`badge ${u.role === 'admin' ? 'badge-navy' : 'badge-neutral'}`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="text-xs">
                      {u.teachCount} teach / {u.learnCount} learn
                    </td>
                    <td className="text-xs">
                      {u.reviewCount > 0 ? (
                        <span className="flex items-center gap-1 font-semibold">
                          <Star size={12} fill="#f59e0b" color="#f59e0b" /> {u.averageRating}
                        </span>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td>
                      <span className={`badge ${u.isActive ? 'badge-success' : 'badge-danger'}`}>
                        {u.isActive ? 'Active' : 'Deactivated'}
                      </span>
                    </td>
                    <td className="text-xs text-muted">{formatDate(u.createdAt)}</td>
                    <td>
                      {u._id !== currentAdmin?._id ? (
                        <button
                          type="button"
                          className={`btn btn-sm ${u.isActive ? 'btn-danger' : 'btn-success'}`}
                          onClick={() => handleToggleUser(u)}
                        >
                          {u.isActive ? (
                            <>
                              <UserX size={14} /> Deactivate
                            </>
                          ) : (
                            <>
                              <UserCheck size={14} /> Reactivate
                            </>
                          )}
                        </button>
                      ) : (
                        <span className="text-xs text-muted">You</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Skills Tab */}
      {tab === 'skills' && (
        <div className="card">
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Skill</th>
                  <th>Category</th>
                  <th>Type</th>
                  <th>Level</th>
                  <th>Owner</th>
                  <th>Created</th>
                </tr>
              </thead>
              <tbody>
                {skills.map((s) => (
                  <tr key={s._id}>
                    <td className="font-semibold">{s.name}</td>
                    <td>{s.category}</td>
                    <td>
                      <span className={`badge ${s.type === 'teach' ? 'badge-success' : 'badge-navy'}`}>
                        {s.type}
                      </span>
                    </td>
                    <td>{s.proficiency}</td>
                    <td>
                      <div>{s.user?.name || 'Deleted User'}</div>
                      <div className="text-xs text-muted">{s.user?.email}</div>
                    </td>
                    <td className="text-xs text-muted">{formatDate(s.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Requests Tab */}
      {tab === 'requests' && (
        <div className="card">
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Sender</th>
                  <th>Receiver</th>
                  <th>Exchange</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {requests.map((r) => {
                  const status = r.isCompleted ? 'completed' : r.status;
                  return (
                    <tr key={r._id}>
                      <td>
                        <div className="font-semibold">{r.sender?.name}</div>
                        <div className="text-xs text-muted">{r.sender?.email}</div>
                      </td>
                      <td>
                        <div className="font-semibold">{r.receiver?.name}</div>
                        <div className="text-xs text-muted">{r.receiver?.email}</div>
                      </td>
                      <td className="text-xs">
                        {r.offeredSkill?.name} ⇄ {r.requestedSkill?.name}
                      </td>
                      <td>
                        <span className={`badge ${getStatusBadgeClass(status)}`}>{status}</span>
                      </td>
                      <td className="text-xs text-muted">{formatDate(r.createdAt)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboardPage;
