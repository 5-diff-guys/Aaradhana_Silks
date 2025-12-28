package com.kovai.kovai_stories.controller;

import com.kovai.kovai_stories.model.Review;
import com.kovai.kovai_stories.repository.ReviewRepository;
import com.kovai.kovai_stories.repository.OrderRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/reviews")
@CrossOrigin(origins = {
        "http://localhost:3000",
        "http://localhost:5173",
        "https://kovaistories.vercel.app",
        "https://kovaistories.com"
})
public class ReviewController {

    @Autowired
    private ReviewRepository reviewRepository;

    @Autowired
    private OrderRepository orderRepository;

    // Get all reviews for a product
    @GetMapping("/product/{productId}")
    public ResponseEntity<Map<String, Object>> getProductReviews(@PathVariable String productId) {
        try {
            List<Review> reviews = reviewRepository.findByProductIdOrderByCreatedAtDesc(productId);

            // Calculate average rating
            double averageRating = reviews.stream()
                    .mapToInt(Review::getRating)
                    .average()
                    .orElse(0.0);

            // Count ratings by star
            Map<Integer, Long> ratingCounts = reviews.stream()
                    .collect(Collectors.groupingBy(Review::getRating, Collectors.counting()));

            Map<String, Object> response = new HashMap<>();
            response.put("reviews", reviews);
            response.put("totalReviews", reviews.size());
            response.put("averageRating", Math.round(averageRating * 10.0) / 10.0);
            response.put("ratingCounts", ratingCounts);

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "Failed to fetch reviews: " + e.getMessage()));
        }
    }

    // Submit a new review
    @PostMapping
    public ResponseEntity<Map<String, Object>> submitReview(@RequestBody Review review) {
        try {
            // Check if user already reviewed this product
            Optional<Review> existingReview = reviewRepository.findByUserIdAndProductId(
                    review.getUserId(), review.getProductId());

            if (existingReview.isPresent()) {
                return ResponseEntity.badRequest()
                        .body(Map.of("error", "You have already reviewed this product"));
            }

            // Validate rating
            if (review.getRating() < 1 || review.getRating() > 5) {
                return ResponseEntity.badRequest()
                        .body(Map.of("error", "Rating must be between 1 and 5"));
            }

            // Set timestamps
            review.setCreatedAt(LocalDateTime.now());

            // TODO: Check if user purchased this product (set verified status)
            // For now, we'll set all reviews as unverified
            review.setVerified(false);

            Review savedReview = reviewRepository.save(review);

            return ResponseEntity.ok(Map.of(
                    "message", "Review submitted successfully",
                    "review", savedReview));

        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "Failed to submit review: " + e.getMessage()));
        }
    }

    // Update review helpful count
    @PatchMapping("/{reviewId}/helpful")
    public ResponseEntity<Map<String, Object>> markHelpful(
            @PathVariable String reviewId,
            @RequestParam String userId) {
        try {
            Optional<Review> reviewOpt = reviewRepository.findById(reviewId);
            if (reviewOpt.isEmpty()) {
                return ResponseEntity.notFound().build();
            }

            Review review = reviewOpt.get();

            // Check if user already marked this review as helpful
            if (review.getHelpfulUserIds().contains(userId)) {
                return ResponseEntity.badRequest()
                        .body(Map.of("error", "You have already marked this review as helpful"));
            }

            // Add user to the list and increment count
            review.getHelpfulUserIds().add(userId);
            review.setHelpfulCount(review.getHelpfulCount() + 1);
            reviewRepository.save(review);

            return ResponseEntity.ok(Map.of(
                    "message", "Review marked as helpful",
                    "helpfulCount", review.getHelpfulCount()));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "Failed to update helpful count"));
        }
    }

    // Get user's reviews
    @GetMapping("/user/{userId}")
    public ResponseEntity<List<Review>> getUserReviews(@PathVariable String userId) {
        try {
            List<Review> reviews = reviewRepository.findByUserIdOrderByCreatedAtDesc(userId);
            return ResponseEntity.ok(reviews);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    // Delete review (for admin or user)
    @DeleteMapping("/{reviewId}")
    public ResponseEntity<Map<String, Object>> deleteReview(@PathVariable String reviewId) {
        try {
            if (reviewRepository.existsById(reviewId)) {
                reviewRepository.deleteById(reviewId);
                return ResponseEntity.ok(Map.of("message", "Review deleted successfully"));
            } else {
                return ResponseEntity.notFound().build();
            }
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "Failed to delete review"));
        }
    }
}