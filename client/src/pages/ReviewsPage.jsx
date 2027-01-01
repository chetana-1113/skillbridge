import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Star, Send, MessageSquare, ArrowLeftRight } from 'lucide-react';
import { reviewAPI } from '../services/endpoints';
import { getErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { formatDate } from '../utils/formatters';
import Avatar from '../components/Avatar';
import Loader from '../components/Loader';
import StarRating from '../components/StarRating';
import EmptyState from '../components/EmptyState';

const ReviewsPage = () => {
  const { user } = useAuth();
  const toast = useToast();

  const [overview, setOverview] = useState({
    averageRating: 0,
    reviewCount: 0,
    pendingToReview: [],
    receivedReviews: [],
    writtenReviews: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('pending'); // pending | received | written

  const [selectedExchange, setSelectedExchange] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadOverview = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await reviewAPI.getMyOverview();
      setOverview(data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!selectedExchange) return;
    if (comment.trim().length < 5) {
      toast.error('Please write at least 5 characters of feedback.');
      return;
    }

    setSubmitting(true);
    try {
      const { data } = await reviewAPI.createReview({
        exchangeRequestId: selectedExchange._id,
        rating,
        comment: comment.trim(),
      });
      toast.success(data.message || 'Review submitted!');
      setSelectedExchange(null);
      setRating(5);
      setComment('');
      loadOverview();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Loader message="Loading reviews and ratings..." />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Reviews &amp; Ratings</h1>
          <p className="text-sm text-muted mt-1">
            Rate completed skill exchanges and track peer feedback on your teaching.
          </p>
        </div>

        <div className="card" style={{ padding: '0.8rem 1.25rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div>
            <div className="text-xs text-muted font-semibold">YOUR AVERAGE RATING</div>
            <div className="flex items-center gap-2 mt-1">
              <span style={{ fontSize: '1.45rem', fontWeight: 800, color: 'var(--navy-900)' }}>
                {overview.reviewCount > 0 ? overview.averageRating : '—'}
              </span>
              <StarRating value={overview.averageRating} size={17} />
              <span className="text-xs text-muted">({overview.reviewCount})</span>
            </div>
          </div>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="tabs">
        <button
          type="button"
          className={`tab-btn ${tab === 'pending' ? 'active' : ''}`}
          onClick={() => setTab('pending')}
        >
          Ready to Review ({overview.pendingToReview.length})
        </button>
        <button
          type="button"
          className={`tab-btn ${tab === 'received' ? 'active' : ''}`}
          onClick={() => setTab('received')}
        >
          Received ({overview.receivedReviews.length})
        </button>
        <button
          type="button"
          className={`tab-btn ${tab === 'written' ? 'active' : ''}`}
          onClick={() => setTab('written')}
        >
          Written ({overview.writtenReviews.length})
        </button>
      </div>

      {/* Pending Exchanges to Review */}
      {tab === 'pending' && (
        overview.pendingToReview.length === 0 ? (
          <EmptyState
            icon={Star}
            title="All caught up!"
            description="Complete an accepted exchange on the Exchange Requests page to unlock peer reviews."
            action={
              <Link to="/requests" className="btn btn-primary">
                Go to Exchange Requests
              </Link>
            }
          />
        ) : (
          <div className="cards-grid-2">
            {overview.pendingToReview.map((ex) => {
              const peer = ex.sender?._id === user?._id ? ex.receiver : ex.sender;
              const isOpen = selectedExchange?._id === ex._id;
              return (
                <div key={ex._id} className="card">
                  <div className="flex items-center justify-between gap-3 mb-3">
                    <div className="flex items-center gap-3">
                      <Avatar user={peer} size="md" />
                      <div>
                        <div className="font-bold">{peer?.name}</div>
                        <div className="text-xs text-muted flex items-center gap-1 mt-1">
                          {ex.offeredSkill?.name} <ArrowLeftRight size={11} /> {ex.requestedSkill?.name}
                        </div>
                      </div>
                    </div>
                    <span className="badge badge-success">Completed</span>
                  </div>

                  {isOpen ? (
                    <form onSubmit={handleSubmitReview} className="mt-3">
                      <div className="form-group">
                        <label className="form-label">Your Rating (1–5)</label>
                        <StarRating value={rating} size={24} interactive onChange={setRating} />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Written Feedback *</label>
                        <textarea
                          className="form-textarea"
                          placeholder={`How was your skill exchange with ${peer?.name}?`}
                          value={comment}
                          onChange={(e) => setComment(e.target.value)}
                          required
                        />
                      </div>
                      <div className="flex gap-2">
                        <button type="submit" className="btn btn-primary btn-sm" disabled={submitting}>
                          <Send size={14} /> {submitting ? 'Submitting...' : 'Submit Review'}
                        </button>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => setSelectedExchange(null)}
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  ) : (
                    <button
                      type="button"
                      className="btn btn-primary btn-sm w-full"
                      onClick={() => {
                        setSelectedExchange(ex);
                        setRating(5);
                        setComment('');
                      }}
                    >
                      <Star size={14} /> Write a Review
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )
      )}

      {/* Received Reviews */}
      {tab === 'received' && (
        overview.receivedReviews.length === 0 ? (
          <EmptyState
            icon={MessageSquare}
            title="No reviews received yet"
            description="Reviews left by your exchange partners will appear here and update your average rating."
          />
        ) : (
          <div className="flex-col gap-3">
            {overview.receivedReviews.map((review) => (
              <div key={review._id} className="card">
                <div className="flex items-center justify-between flex-wrap gap-2 mb-2">
                  <div className="flex items-center gap-3">
                    <Avatar user={review.reviewer} size="sm" />
                    <div>
                      <div className="font-bold text-sm">{review.reviewer?.name}</div>
                      <div className="text-xs text-muted">{formatDate(review.createdAt)}</div>
                    </div>
                  </div>
                  <StarRating value={review.rating} size={17} />
                </div>
                <p className="text-sm text-secondary">{review.comment}</p>
              </div>
            ))}
          </div>
        )
      )}

      {/* Written Reviews */}
      {tab === 'written' && (
        overview.writtenReviews.length === 0 ? (
          <EmptyState
            icon={MessageSquare}
            title="You haven't written any reviews yet"
            description="Once you rate a completed exchange partner, your feedback will appear here."
          />
        ) : (
          <div className="flex-col gap-3">
            {overview.writtenReviews.map((review) => (
              <div key={review._id} className="card">
                <div className="flex items-center justify-between flex-wrap gap-2 mb-2">
                  <div className="flex items-center gap-3">
                    <Avatar user={review.reviewee} size="sm" />
                    <div>
                      <div className="font-bold text-sm">Reviewed {review.reviewee?.name}</div>
                      <div className="text-xs text-muted">{formatDate(review.createdAt)}</div>
                    </div>
                  </div>
                  <StarRating value={review.rating} size={17} />
                </div>
                <p className="text-sm text-secondary">{review.comment}</p>
              </div>
            ))}
          </div>
        )
      )}
    </div>
  );
};

export default ReviewsPage;
