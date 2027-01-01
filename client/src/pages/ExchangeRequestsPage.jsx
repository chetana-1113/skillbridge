import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeftRight,
  Check,
  X,
  Ban,
  CheckCircle2,
  Calendar,
  Star,
} from 'lucide-react';
import { requestAPI } from '../services/endpoints';
import { getErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { formatDate, getStatusBadgeClass } from '../utils/formatters';
import Avatar from '../components/Avatar';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';

const ExchangeRequestsPage = () => {
  const { user } = useAuth();
  const toast = useToast();

  const [tab, setTab] = useState('received'); // received | sent | history
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState('');
  const [error, setError] = useState('');

  const loadRequests = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res =
        tab === 'received'
          ? await requestAPI.getReceived()
          : tab === 'sent'
          ? await requestAPI.getSent()
          : await requestAPI.getHistory();
      setRequests(res.data.requests || []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [tab]);

  useEffect(() => {
    loadRequests();
  }, [loadRequests]);

  const handleAction = async (id, actionFn, label) => {
    setBusyId(id);
    try {
      const { data } = await actionFn(id);
      toast.success(data.message || label);
      loadRequests();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusyId('');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Exchange Requests</h1>
          <p className="text-sm text-muted mt-1">
            Review incoming proposals, track sent requests, and mark finished swaps as completed.
          </p>
        </div>
        <Link to="/matches" className="btn btn-primary">
          <ArrowLeftRight size={16} /> Find New Matches
        </Link>
      </div>

      <div className="tabs">
        <button
          type="button"
          className={`tab-btn ${tab === 'received' ? 'active' : ''}`}
          onClick={() => setTab('received')}
        >
          Received Requests
        </button>
        <button
          type="button"
          className={`tab-btn ${tab === 'sent' ? 'active' : ''}`}
          onClick={() => setTab('sent')}
        >
          Sent Requests
        </button>
        <button
          type="button"
          className={`tab-btn ${tab === 'history' ? 'active' : ''}`}
          onClick={() => setTab('history')}
        >
          Full History
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <Loader message="Loading exchange requests..." />
      ) : requests.length === 0 ? (
        <EmptyState
          icon={ArrowLeftRight}
          title={`No ${tab === 'history' ? '' : tab + ' '}exchange requests yet`}
          description="Browse skill matches to connect with peers and propose your first skill swap."
          action={
            <Link to="/matches" className="btn btn-primary">
              Explore Matches
            </Link>
          }
        />
      ) : (
        <div className="flex-col gap-3">
          {requests.map((req) => {
            const isSender = req.sender?._id === user?._id;
            const peer = isSender ? req.receiver : req.sender;
            const displayStatus = req.isCompleted ? 'completed' : req.status;

            return (
              <div key={req._id} className="card">
                <div className="flex items-center justify-between flex-wrap gap-4">
                  <div className="flex items-center gap-3">
                    <Avatar user={peer} size="md" />
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <Link to={`/profile/${peer?._id}`} className="font-bold">
                          {peer?.name}
                        </Link>
                        <span className="badge badge-neutral">
                          {isSender ? 'Sent' : 'Received'}
                        </span>
                        <span className={`badge ${getStatusBadgeClass(displayStatus)}`}>
                          {displayStatus.charAt(0).toUpperCase() + displayStatus.slice(1)}
                        </span>
                      </div>
                      <div className="text-xs text-muted mt-1">
                        Requested on {formatDate(req.createdAt)}
                        {peer?.location ? ` • ${peer.location}` : ''}
                      </div>
                    </div>
                  </div>

                  {/* Skill Exchange Visual */}
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="badge badge-success">
                      {isSender ? 'You teach' : 'They teach'}: {req.offeredSkill?.name || 'Skill'}
                    </span>
                    <ArrowLeftRight size={15} color="#4D79A8" />
                    <span className="badge badge-blue">
                      {isSender ? 'You learn' : 'You teach'}: {req.requestedSkill?.name || 'Skill'}
                    </span>
                  </div>
                </div>

                {req.message && (
                  <p
                    className="text-sm text-secondary mt-3"
                    style={{
                      background: 'var(--bg)',
                      padding: '0.7rem 0.9rem',
                      borderRadius: 'var(--radius-sm)',
                      borderLeft: '3px solid var(--sky-blue)',
                    }}
                  >
                    “{req.message}”
                  </p>
                )}

                <div className="flex justify-between items-center flex-wrap gap-3 mt-4" style={{ borderTop: '1px solid var(--border)', paddingTop: '0.85rem' }}>
                  <div className="text-xs text-muted">
                    {req.isCompleted
                      ? `Completed on ${formatDate(req.completedAt)}`
                      : req.respondedAt
                      ? `Updated on ${formatDate(req.respondedAt)}`
                      : 'Awaiting response'}
                  </div>

                  <div className="flex gap-2 flex-wrap">
                    {/* Receiver actions on pending */}
                    {!isSender && req.status === 'pending' && (
                      <>
                        <button
                          type="button"
                          className="btn btn-success btn-sm"
                          disabled={busyId === req._id}
                          onClick={() => handleAction(req._id, requestAPI.accept, 'Accepted!')}
                        >
                          <Check size={15} /> Accept
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          disabled={busyId === req._id}
                          onClick={() => handleAction(req._id, requestAPI.reject, 'Rejected.')}
                        >
                          <X size={15} /> Reject
                        </button>
                      </>
                    )}

                    {/* Sender action on pending */}
                    {isSender && req.status === 'pending' && (
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        disabled={busyId === req._id}
                        onClick={() => handleAction(req._id, requestAPI.cancel, 'Cancelled.')}
                      >
                        <Ban size={14} /> Cancel Request
                      </button>
                    )}

                    {/* Actions on accepted exchanges */}
                    {req.status === 'accepted' && !req.isCompleted && (
                      <>
                        <Link to="/sessions" className="btn btn-secondary btn-sm">
                          <Calendar size={14} /> Schedule Session
                        </Link>
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          disabled={busyId === req._id}
                          onClick={() =>
                            handleAction(req._id, requestAPI.complete, 'Marked completed!')
                          }
                        >
                          <CheckCircle2 size={14} /> Mark Completed
                        </button>
                      </>
                    )}

                    {/* Review action on completed */}
                    {req.isCompleted && (
                      req.hasReviewed ? (
                        <span className="badge badge-success">
                          <Star size={12} fill="#059669" /> Reviewed
                        </span>
                      ) : (
                        <Link to="/reviews" className="btn btn-primary btn-sm">
                          <Star size={14} /> Leave Review
                        </Link>
                      )
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ExchangeRequestsPage;
