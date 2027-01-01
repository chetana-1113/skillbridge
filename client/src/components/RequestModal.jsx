import { useEffect, useState } from 'react';
import { X, ArrowLeftRight } from 'lucide-react';
import { requestAPI, skillAPI } from '../services/endpoints';
import { getErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';
import Avatar from './Avatar';

const RequestModal = ({
  open,
  onClose,
  receiver,
  defaultOfferedSkillId = '',
  defaultRequestedSkillId = '',
  onSent,
}) => {
  const toast = useToast();
  const [myTeachSkills, setMyTeachSkills] = useState([]);
  const [theirTeachSkills, setTheirTeachSkills] = useState([]);
  const [offeredSkillId, setOfferedSkillId] = useState(defaultOfferedSkillId);
  const [requestedSkillId, setRequestedSkillId] = useState(defaultRequestedSkillId);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open || !receiver?._id) return;
    setError('');
    setMessage('');
    setLoading(true);

    Promise.all([
      skillAPI.getSkills({ mine: true, type: 'teach' }),
      skillAPI.getSkills({ userId: receiver._id, type: 'teach' }),
    ])
      .then(([mineRes, theirsRes]) => {
        const mine = mineRes.data.skills || [];
        const theirs = theirsRes.data.skills || [];
        setMyTeachSkills(mine);
        setTheirTeachSkills(theirs);

        setOfferedSkillId(
          defaultOfferedSkillId && mine.some((s) => s._id === defaultOfferedSkillId)
            ? defaultOfferedSkillId
            : mine[0]?._id || ''
        );
        setRequestedSkillId(
          defaultRequestedSkillId && theirs.some((s) => s._id === defaultRequestedSkillId)
            ? defaultRequestedSkillId
            : theirs[0]?._id || ''
        );
      })
      .catch((err) => {
        setError(getErrorMessage(err));
      })
      .finally(() => setLoading(false));
  }, [open, receiver, defaultOfferedSkillId, defaultRequestedSkillId]);

  if (!open || !receiver) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!offeredSkillId || !requestedSkillId) {
      setError('Please select both the skill you will teach and the skill you want to learn.');
      return;
    }

    setSubmitting(true);
    try {
      const { data } = await requestAPI.createRequest({
        receiverId: receiver._id,
        offeredSkillId,
        requestedSkillId,
        message: message.trim(),
      });
      toast.success(data.message || 'Exchange request sent!');
      onSent?.(data.request);
      onClose();
    } catch (err) {
      const msg = getErrorMessage(err);
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="card-header" style={{ marginBottom: '1rem' }}>
          <div className="flex items-center gap-3">
            <Avatar user={receiver} size="sm" />
            <div>
              <h3 className="card-title" style={{ fontSize: '1rem' }}>
                Send Exchange Request
              </h3>
              <p className="text-xs text-muted">to {receiver.name}</p>
            </div>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        {loading ? (
          <div className="loading-wrap" style={{ padding: '2rem' }}>
            <div className="spinner" />
          </div>
        ) : myTeachSkills.length === 0 ? (
          <div className="alert alert-info">
            You need to add at least one teaching skill to your profile before sending an exchange
            request.
          </div>
        ) : theirTeachSkills.length === 0 ? (
          <div className="alert alert-info">
            {receiver.name} has not listed any teaching skills yet.
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Skill I Will Teach *</label>
              <select
                className="form-select"
                value={offeredSkillId}
                onChange={(e) => setOfferedSkillId(e.target.value)}
                required
              >
                {myTeachSkills.map((s) => (
                  <option key={s._id} value={s._id}>
                    {s.name} ({s.proficiency})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex justify-center" style={{ margin: '-0.25rem 0 0.75rem' }}>
              <span className="badge badge-blue">
                <ArrowLeftRight size={13} /> Skill Swap
              </span>
            </div>

            <div className="form-group">
              <label className="form-label">Skill I Want to Learn from {receiver.name.split(' ')[0]} *</label>
              <select
                className="form-select"
                value={requestedSkillId}
                onChange={(e) => setRequestedSkillId(e.target.value)}
                required
              >
                {theirTeachSkills.map((s) => (
                  <option key={s._id} value={s._id}>
                    {s.name} ({s.proficiency})
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Introductory Message (optional)</label>
              <textarea
                className="form-textarea"
                placeholder={`Hi ${receiver.name.split(' ')[0]}, I'd love to exchange skills with you!`}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                maxLength={500}
              />
            </div>

            <div className="flex justify-between gap-3 mt-4">
              <button type="button" className="btn btn-secondary" onClick={onClose}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? 'Sending...' : 'Send Request'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default RequestModal;
