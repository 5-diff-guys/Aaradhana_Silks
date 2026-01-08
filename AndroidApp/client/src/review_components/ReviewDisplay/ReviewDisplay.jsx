import React, { useState, useEffect } from 'react';
import StarRating from '../StarRating/StarRating';
import ReviewForm from '../ReviewForm/ReviewForm';
import { reviewService } from '../../reviewService';
import './ReviewDisplay.css';

const ReviewDisplay = ({ productId }) => {
  const [reviewData, setReviewData] = useState({
    reviews: [],
    totalReviews: 0,
    averageRating: 0,
    ratingCounts: {}
  });
  const [loading, setLoading] = useState(true);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [filterRating, setFilterRating] = useState(0); // 0 = all ratings
  const [sortBy, setSortBy] = useState('newest'); // newest, oldest, rating-high, rating-low

  useEffect(() => {
    fetchReviews();
  }, [productId]);

  const fetchReviews = async () => {
    try {
      setLoading(true);
      const data = await reviewService.getProductReviews(productId);
      setReviewData(data);
    } catch (error) {
      console.error('Error fetching reviews:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleReviewSubmitted = () => {
    setShowReviewForm(false);
    fetchReviews(); // Refresh reviews after submission
  };

  const handleMarkHelpful = async (reviewId) => {
    try {
      // Get userId from localStorage
      const user = JSON.parse(localStorage.getItem('user'));
      if (!user || !user.id) {
        alert('Please log in to mark reviews as helpful');
        return;
      }

      await reviewService.markHelpful(reviewId, user.id);
      fetchReviews(); // Refresh to show updated helpful count
    } catch (error) {
      console.error('Error marking review as helpful:', error);
      alert(error.message || 'Failed to mark review as helpful');
    }
  };

  const getFilteredAndSortedReviews = () => {
    let filteredReviews = reviewData.reviews;

    // Filter by rating
    if (filterRating > 0) {
      filteredReviews = filteredReviews.filter(review => review.rating === filterRating);
    }

    // Sort reviews
    filteredReviews = [...filteredReviews].sort((a, b) => {
      switch (sortBy) {
        case 'oldest':
          return new Date(a.createdAt) - new Date(b.createdAt);
        case 'rating-high':
          return b.rating - a.rating;
        case 'rating-low':
          return a.rating - b.rating;
        case 'newest':
        default:
          return new Date(b.createdAt) - new Date(a.createdAt);
      }
    });

    return filteredReviews;
  };

  const getRatingPercentage = (rating) => {
    const count = reviewData.ratingCounts[rating] || 0;
    return reviewData.totalReviews > 0 ? (count / reviewData.totalReviews) * 100 : 0;
  };

  if (loading) {
    return (
      <div className="reviews-section">
        <div className="loading">Loading reviews...</div>
      </div>
    );
  }

  const filteredReviews = getFilteredAndSortedReviews();

  return (
    <div className="reviews-section">
      {/* Reviews Summary */}
      <div className="reviews-summary">
        <div className="summary-header">
          <h3>Customer Reviews</h3>
          <button
            className="write-review-btn"
            onClick={() => setShowReviewForm(!showReviewForm)}
          >
            {showReviewForm ? 'Cancel' : 'Write a Review'}
          </button>
        </div>

        <div className="summary-content">
          <div className="rating-overview">
            <div className="overall-rating">
              <StarRating rating={reviewData.averageRating} size="large" />
              <div className="rating-details">
                <span className="rating-number">{reviewData.averageRating.toFixed(1)}</span>
                <span className="total-reviews">Based on {reviewData.totalReviews} reviews</span>
              </div>
            </div>

            <div className="rating-breakdown">
              {[5, 4, 3, 2, 1].map(rating => (
                <div key={rating} className="rating-bar-item">
                  <span className="rating-label">{rating} ★</span>
                  <div className="rating-bar">
                    <div
                      className="rating-fill"
                      style={{ width: `${getRatingPercentage(rating)}%` }}
                    ></div>
                  </div>
                  <span className="rating-count">
                    {reviewData.ratingCounts[rating] || 0}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Review Form */}
      {showReviewForm && (
        <ReviewForm
          productId={productId}
          onReviewSubmitted={handleReviewSubmitted}
          onCancel={() => setShowReviewForm(false)}
        />
      )}

      {/* Reviews Filters and Sort */}
      {reviewData.totalReviews > 0 && (
        <div className="reviews-controls">
          <div className="filter-controls">
            <label>Filter by rating:</label>
            <select
              value={filterRating}
              onChange={(e) => setFilterRating(Number(e.target.value))}
            >
              <option value={0}>All ratings</option>
              <option value={5}>5 stars</option>
              <option value={4}>4 stars</option>
              <option value={3}>3 stars</option>
              <option value={2}>2 stars</option>
              <option value={1}>1 star</option>
            </select>
          </div>

          <div className="sort-controls">
            <label>Sort by:</label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="rating-high">Highest rating</option>
              <option value="rating-low">Lowest rating</option>
            </select>
          </div>
        </div>
      )}

      {/* Reviews List */}
      <div className="reviews-list">
        {filteredReviews.length === 0 ? (
          <div className="no-reviews">
            <p>No reviews yet. Be the first to review this product!</p>
          </div>
        ) : (
          filteredReviews.map((review) => (
            <div key={review.id} className="review-item">
              <div className="review-header">
                <div className="reviewer-info">
                  <div className="reviewer-avatar">
                    {review.userName.charAt(0).toUpperCase()}
                  </div>
                  <div className="reviewer-details">
                    <span className="reviewer-name">{review.userName}</span>
                    {review.verified && (
                      <span className="verified-badge">✓ Verified Purchase</span>
                    )}
                  </div>
                </div>
                <div className="review-date">
                  {new Date(review.createdAt).toLocaleDateString()}
                </div>
              </div>

              <div className="review-rating">
                <StarRating rating={review.rating} size="small" />
              </div>

              {review.title && (
                <div className="review-title">{review.title}</div>
              )}

              <div className="review-comment">{review.comment}</div>

              <div className="review-actions">
                {(() => {
                  const user = JSON.parse(localStorage.getItem('user') || '{}');
                  const hasLiked = review.helpfulUserIds?.includes(user.id);

                  return (
                    <button
                      className={`helpful-btn ${hasLiked ? 'already-helpful' : ''}`}
                      onClick={() => handleMarkHelpful(review.id)}
                      disabled={hasLiked}
                    >
                      👍 {hasLiked ? 'Already marked helpful' : 'Helpful'} ({review.helpfulCount || 0})
                    </button>
                  );
                })()}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ReviewDisplay;