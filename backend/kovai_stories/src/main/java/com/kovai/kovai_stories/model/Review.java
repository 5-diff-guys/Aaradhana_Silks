package com.kovai.kovai_stories.model;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Data // ✅ Generates Getters, Setters, toString, equals, hashCode
@NoArgsConstructor // ✅ Generates a no-arg constructor
@AllArgsConstructor // ✅ Generates a constructor with all fields
@Document(collection = "reviews")
public class Review {

    @Id
    private String id;
    private String productId;
    private String userId;
    private String userName;
    private String userEmail;
    private Integer rating; // 1-5
    private String title;
    private String comment;
    private List<String> images; // Review photos (optional)
    private LocalDateTime createdAt = LocalDateTime.now();
    private Boolean verified = false; // Verified purchase
    private Integer helpfulCount = 0;
    private List<String> helpfulUserIds = new ArrayList<>(); // Track users who marked as helpful
    private String orderNumber; // Link to purchase
}
