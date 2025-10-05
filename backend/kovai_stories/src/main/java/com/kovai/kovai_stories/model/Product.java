package com.kovai.kovai_stories.model;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.Field;

import java.util.*;

@Document(collection = "products")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Product {

    @Id
    private String id;

    private String name;
    private String category;

    private Integer price;

    public String getTitle() {
        return this.name;
    }

    @Field("size")
    private ArrayList<String> size = new ArrayList<>();

    private String brand;

    @Field("images")
    private Object images; // Can be ArrayList<String> for URLs or ProductImages for base64

    // Additional fields for enhanced product details
    private String description;
    private String material;
    private String care;
    private String countryOfOrigin;
    private String manufacturer;
    
    @Field("colors")
    private ArrayList<String> colors = new ArrayList<>();
    
    private String fit; // e.g., "Regular Fit", "Oversized Fit"
    private Boolean inStock;
    private Integer stockQuantity;
    private String sku;
    
    @Field("tags")
    private ArrayList<String> tags = new ArrayList<>();
    
    // Additional fields for product detail page
    private String longDescription;
    private String washingInstructions;
    
    @Field("sizeStock")
    private HashMap<String, Integer> sizeStock = new HashMap<>(); // Size -> Stock quantity mapping
    
    private Boolean featured;
    private String createdAt; // Changed to String to avoid date parsing issues
    private String updatedAt;  // Changed to String to avoid date parsing issues

    @Field("__v")
    private Integer version;

    // New fields for product ratings and reviews
    private Double averageRating = 0.0;
    private Integer totalReviews = 0;

    // Getters and setters for new fields
    public Double getAverageRating() {
        return averageRating;
    }

    public void setAverageRating(Double averageRating) {
        this.averageRating = averageRating;
    }

    public Integer getTotalReviews() {
        return totalReviews;
    }

    public void setTotalReviews(Integer totalReviews) {
        this.totalReviews = totalReviews;
    }
}

