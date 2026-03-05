package com.kovai.kovai_stories.repository;

import com.kovai.kovai_stories.model.Review;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional; 

@Repository
public interface ReviewRepository extends MongoRepository<Review, String> {
    
    // Find all reviews for a specific product
    List<Review> findByProductIdOrderByCreatedAtDesc(String productId);
    
    // Find reviews by user
    List<Review> findByUserIdOrderByCreatedAtDesc(String userId);
    
    // Find review by user and product (to prevent duplicate reviews)
    Optional<Review> findByUserIdAndProductId(String userId, String productId);
    
    // Count reviews for a product
    long countByProductId(String productId);
    
    // Find reviews by rating
    List<Review> findByProductIdAndRating(String productId, Integer rating);
    
    // Get average rating for a product
    @Query("{'productId': ?0}")
    List<Review> findReviewsForAverageRating(String productId);
}