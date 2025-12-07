package com.kovai.kovai_stories.model;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import org.springframework.data.mongodb.core.mapping.Field;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class OrderItem {
    @Field("id")
    private String id;

    @Field("productId")
    private String productId;

    @Field("productName")
    private String productName;

    @Field("quantity")
    private int quantity;

    @Field("price")
    private double price;

    @Field("size")
    private String size;

    @Field("color")
    private String color;

    @Field("discountedPrice")
    private Double discountedPrice;

    @Field("isDiscountActive")
    private Boolean isDiscountActive;

    @Field("discountPercentage")
    private Double discountPercentage;

    // ✅ Optional - Reference to full product (don't save this, just for processing)
    private transient Product product;

    @Field("image") // Single image (for backward compatibility)
    private String image;

    @Field("images") // Product images array
    private Object images;

}