import React, { useState } from 'react';
import StarRating from '../StarRating/StarRating';
import { reviewService } from '../../reviewService';
import './ReviewForm.css';

const ReviewForm = ({ productId, onReviewSubmitted, onCancel }) => {
  const [formData, setFormData] = useState({
    rating: 0,
    title: '',
    comment: '',
    userName: '',
    userEmail: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleRatingChange = (rating) => {
    setFormData(prev => ({
      ...prev,
      rating
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation
    if (formData.rating === 0) {
      setError('Please select a rating');
      return;
    }
    
    if (formData.comment.trim().length < 10) {
      setError('Review comment must be at least 10 characters long');
      return;
    }
    
    if (!formData.userName.trim()) {
      setError('Please enter your name');
      return;
    }

    try {
      setIsSubmitting(true);
      setError('');
      
      const reviewData = {
        ...formData,
        productId,
        userId: localStorage.getItem('userId') || `guest_${Date.now()}`, // Temporary user ID
      };
      
      await reviewService.submitReview(reviewData);
      
      // Reset form
      setFormData({
        rating: 0,
        title: '',
        comment: '',
        userName: '',
        userEmail: ''
      });
      
      // Notify parent component
      if (onReviewSubmitted) {
        onReviewSubmitted();
      }
      
    } catch (error) {
      setError(error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="review-form-container">
      <div className="review-form-header">
        <h3>Write a Review</h3>
        <p>Share your experience with this product</p>
      </div>
      
      <form onSubmit={handleSubmit} className="review-form">
        {/* Rating Selection */}
        <div className="form-group">
          <label>Your Rating *</label>
          <div className="rating-input">
            <StarRating
              rating={formData.rating}
              interactive={true}
              onRatingChange={handleRatingChange}
              size="large"
            />
            <span className="rating-label">
              {formData.rating === 0 && 'Select a rating'}
              {formData.rating === 1 && 'Poor'}
              {formData.rating === 2 && 'Fair'}
              {formData.rating === 3 && 'Good'}
              {formData.rating === 4 && 'Very Good'}
              {formData.rating === 5 && 'Excellent'}
            </span>
          </div>
        </div>

        {/* Review Title */}
        <div className="form-group">
          <label htmlFor="title">Review Title (Optional)</label>
          <input
            type="text"
            id="title"
            name="title"
            value={formData.title}
            onChange={handleInputChange}
            placeholder="Summarize your review"
            maxLength={100}
          />
        </div>

        {/* Review Comment */}
        <div className="form-group">
          <label htmlFor="comment">Your Review *</label>
          <textarea
            id="comment"
            name="comment"
            value={formData.comment}
            onChange={handleInputChange}
            placeholder="Tell others what you think about this product. What did you like or dislike? How did you use this product?"
            rows={5}
            maxLength={1000}
            required
          />
          <div className="character-count">
            {formData.comment.length}/1000 characters
          </div>
        </div>

        {/* User Name */}
        <div className="form-group">
          <label htmlFor="userName">Your Name *</label>
          <input
            type="text"
            id="userName"
            name="userName"
            value={formData.userName}
            onChange={handleInputChange}
            placeholder="Enter your name"
            required
          />
        </div>

        {/* User Email */}
        <div className="form-group">
          <label htmlFor="userEmail">Email (Optional)</label>
          <input
            type="email"
            id="userEmail"
            name="userEmail"
            value={formData.userEmail}
            onChange={handleInputChange}
            placeholder="Enter your email (won't be shown publicly)"
          />
        </div>

        {/* Error Message */}
        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        {/* Form Actions */}
        <div className="form-actions">
          <button
            type="button"
            onClick={onCancel}
            className="btn-cancel"
            disabled={isSubmitting}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="btn-submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Submitting...' : 'Submit Review'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ReviewForm;