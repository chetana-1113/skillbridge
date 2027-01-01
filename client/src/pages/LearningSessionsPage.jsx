import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  Plus,
  Clock,
  ExternalLink,
  CheckCircle2,
  Trash2,
  X,
  Ban,
} from 'lucide-react';
import { requestAPI, sessionAPI } from '../services/endpoints';
import { getErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { formatDateTime, getStatusBadgeClass } from '../utils/formatters';
import Avatar from '../components/Avatar';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';

const LearningSessionsPage = () => {
  const { user } = useAuth();
  const toast = useToast();

  const [sessions, setSessions] = useState([]);
  const [acceptedExchanges, setAcceptedExchanges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    exchangeRequestId: '',
    title: '',
    topic: '',
    scheduledDate: '',
    durationMinutes: 60,
    meetingLink: '',
    notes: '',
  });

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [sessRes, histRes] = await Promise.all([
        sessionAPI.getSessions(),
        requestAPI.getHistory(),
      ]);
      setSessions(sessRes.data.sessions || []);
      const accepted = (histRes.data.requests || []).filter((r) => r.status === 'accepted');
      setAcceptedExchanges(accepted);
      if (accepted.length > 0 && !form.exchangeRequestId) {
        setForm((prev) => ({ ...prev, exchangeRequestId: accepted[0]._id }));
      }
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.exchangeRequestId) {
      toast.error('Please select an accepted exchange first.');
      return;
    }
    setSubmitting(true);
    try {
      const { data } = await sessionAPI.createSession({
        ...form,
        durationMinutes: Number(form.durationMinutes),
      });
      toast.success(data.message || 'Session scheduled!');
      setModalOpen(false);
      setForm({
        exchangeRequestId: acceptedExchanges[0]?._id || '',
        title: '',
        topic: '',
        scheduledDate: '',
        durationMinutes: 60,
        meetingLink: '',
        notes: '',
      });
      loadAll();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await sessionAPI.updateSession(id, { status });
      toast.success(`Session marked as ${status}.`);
      loadAll();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this learning session?')) return;
    try {
      await sessionAPI.deleteSession(id);
      toast.success('Session deleted.');
      loadAll();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (loading) return <Loader message="Loading learning sessions..." />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Learning Sessions</h1>
          <p className="text-sm text-muted mt-1">
            Schedule and track peer-to-peer study sessions linked to your accepted exchanges.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          disabled={acceptedExchanges.length === 0}
          onClick={() => setModalOpen(true)}
          title={
            acceptedExchanges.length === 0
              ? 'Accept an exchange request first'
              : 'Schedule a new learning session'
          }
        >
          <Plus size={16} /> Schedule Session
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {acceptedExchanges.length === 0 && (
        <div className="alert alert-info mb-5">
          To schedule a learning session, first accept an exchange request on the{' '}
          <Link to="/requests" className="font-bold" style={{ textDecoration: 'underline' }}>
            Exchange Requests
          </Link>{' '}
          page.
        </div>
      )}

      {sessions.length === 0 ? (
        <EmptyState
          icon={Calendar}
          title="No learning sessions scheduled yet"
          description="Plan your first live video or in-person skill swap session with your matched partner."
          action={
            acceptedExchanges.length > 0 ? (
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setModalOpen(true)}
              >
                <Plus size={16} /> Schedule First Session
              </button>
            ) : (
              <Link to="/matches" className="btn btn-primary">
                Find Matches
              </Link>
            )
          }
        />
      ) : (
        <div className="cards-grid-2">
          {sessions.map((session) => {
            const partner = session.participants?.find((p) => p._id !== user?._id);
            const offeredName = session.exchangeRequest?.offeredSkill?.name;
            const requestedName = session.exchangeRequest?.requestedSkill?.name;

            return (
              <div key={session._id} className="card flex-col justify-between gap-3">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className={`badge ${getStatusBadgeClass(session.status)}`}>
                      {session.status.charAt(0).toUpperCase() + session.status.slice(1)}
                    </span>
                    <span className="badge badge-navy flex items-center gap-1">
                      <Clock size={12} /> {session.durationMinutes} min
                    </span>
                  </div>

                  <h3 style={{ fontSize: '1.12rem', marginBottom: '0.25rem' }}>{session.title}</h3>
                  {session.topic && (
                    <p className="text-sm text-secondary mb-2">{session.topic}</p>
                  )}

                  <div className="text-sm font-medium text-purple flex items-center gap-2 mb-3">
                    <Calendar size={15} /> {formatDateTime(session.scheduledDate)}
                  </div>

                  <div
                    className="flex items-center justify-between flex-wrap gap-2"
                    style={{
                      background: 'var(--bg)',
                      padding: '0.75rem',
                      borderRadius: 'var(--radius-sm)',
                    }}
                  >
                    <div className="flex items-center gap-2">
                      <Avatar user={partner} size="sm" />
                      <div>
                        <div className="text-sm font-semibold">{partner?.name || 'Partner'}</div>
                        <div className="text-xs text-muted">
                          {offeredName && requestedName
                            ? `${offeredName} ⇄ ${requestedName}`
                            : 'Skill Exchange'}
                        </div>
                      </div>
                    </div>
                    {session.meetingLink && (
                      <a
                        href={session.meetingLink}
                        target="_blank"
                        rel="noreferrer"
                        className="btn btn-secondary btn-sm"
                      >
                        Join Link <ExternalLink size={13} />
                      </a>
                    )}
                  </div>

                  {session.notes && (
                    <p className="text-xs text-muted mt-3">Notes: {session.notes}</p>
                  )}
                </div>

                <div
                  className="flex items-center justify-between gap-2 flex-wrap"
                  style={{ borderTop: '1px solid var(--border)', paddingTop: '0.8rem' }}
                >
                  <div className="flex gap-2">
                    {session.status === 'scheduled' && (
                      <>
                        <button
                          type="button"
                          className="btn btn-success btn-sm"
                          onClick={() => handleStatusChange(session._id, 'completed')}
                        >
                          <CheckCircle2 size={14} /> Complete
                        </button>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => handleStatusChange(session._id, 'cancelled')}
                        >
                          <Ban size={14} /> Cancel
                        </button>
                      </>
                    )}
                  </div>
                  <button
                    type="button"
                    className="icon-btn"
                    style={{ width: 32, height: 32, color: 'var(--danger)' }}
                    onClick={() => handleDelete(session._id)}
                    title="Delete session"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create Session Modal */}
      {modalOpen && (
        <div className="modal-backdrop" onClick={() => setModalOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="card-header">
              <h3 className="card-title">Schedule Learning Session</h3>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setModalOpen(false)}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreate}>
              <div className="form-group">
                <label className="form-label">Linked Accepted Exchange *</label>
                <select
                  className="form-select"
                  value={form.exchangeRequestId}
                  onChange={(e) => setForm({ ...form, exchangeRequestId: e.target.value })}
                  required
                >
                  {acceptedExchanges.map((ex) => {
                    const peer = ex.sender?._id === user?._id ? ex.receiver : ex.sender;
                    return (
                      <option key={ex._id} value={ex._id}>
                        {peer?.name} ({ex.offeredSkill?.name} ⇄ {ex.requestedSkill?.name})
                      </option>
                    );
                  })}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Session Title *</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g., Python Functions & Excel Pivot Tables"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Date &amp; Time *</label>
                  <input
                    type="datetime-local"
                    className="form-input"
                    value={form.scheduledDate}
                    onChange={(e) => setForm({ ...form, scheduledDate: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Duration (minutes)</label>
                  <input
                    type="number"
                    min={15}
                    max={480}
                    step={15}
                    className="form-input"
                    value={form.durationMinutes}
                    onChange={(e) => setForm({ ...form, durationMinutes: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Topic / Agenda</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="What will you cover in this session?"
                  value={form.topic}
                  onChange={(e) => setForm({ ...form, topic: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Meeting Link (optional)</label>
                <input
                  type="url"
                  className="form-input"
                  placeholder="https://meet.google.com/..."
                  value={form.meetingLink}
                  onChange={(e) => setForm({ ...form, meetingLink: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Preparation Notes</label>
                <textarea
                  className="form-textarea"
                  placeholder="Any files, links, or prerequisites to bring..."
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                />
              </div>

              <div className="flex justify-between gap-3 mt-4">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Scheduling...' : 'Save Session'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default LearningSessionsPage;
