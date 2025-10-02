package com.kovai.kovai_stories.model;

import lombok.Data;
import java.math.BigDecimal;

@Data
public class OrderItem {
    private String id;
    private String productId;
    private int quantity;
    private double price;
    private String productName;
    
    // ✅ ADD - New fields for enhanced functionality
    private Product product; // For JPA-style access
    private Order order; // For JPA-style access
    private BigDecimal priceDecimal;
    private String size;
    private String color;
    
    // ✅ ADD - Helper methods for compatibility
    public void setProduct(Product product) {
        this.product = product;
        if (product != null) {
            this.productId = product.getId().toString();
            this.productName = product.getTitle();
        }
    }
    
    public Product getProduct() {
        return this.product;
    }
    
    public void setOrder(Order order) {
        this.order = order;
    }
    
    public Order getOrder() {
        return this.order;
    }
    
    public void setPrice(BigDecimal price) {
        this.priceDecimal = price;
        this.price = price.doubleValue();
    }
    
    public BigDecimal getPriceDecimal() {
        return this.priceDecimal != null ? this.priceDecimal : BigDecimal.valueOf(this.price);
    }
}