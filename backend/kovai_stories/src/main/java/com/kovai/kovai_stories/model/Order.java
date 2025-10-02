package com.kovai.kovai_stories.model;

import lombok.Data;
import java.time.Instant;
import java.time.LocalDateTime;
import java.math.BigDecimal;
import java.util.List;

@Data
public class Order {
    private String id;
    private String userId;
    private List<OrderItem> items;
    private double total;
    private String status;
    private Instant createdAt;
    private Instant updatedAt;
    private String paymentStatus;

    // ✅ ADD - New fields for enhanced functionality (won't break existing)
    private String customerName;
    private String customerEmail; 
    private String customerPhone;
    private String shippingAddress;
    private BigDecimal totalAmount;
    private PaymentMethod paymentMethod;
    private LocalDateTime orderDate;
    private User user; // For JPA compatibility
    private List<OrderItem> orderItems; // Alternative name

    // ✅ ADD - Enums for better structure
    public enum OrderStatus {
        PENDING, CONFIRMED, SHIPPED, DELIVERED, CANCELLED
    }
    
    public enum PaymentMethod {
        COD, ONLINE, UPI
    }
    
    // ✅ ADD - Helper methods for backward compatibility
    public void setUser(User user) {
        this.user = user;
        if (user != null) {
            this.userId = user.getId().toString();
        }
    }
    
    public User getUser() {
        return this.user;
    }
    
    public void setOrderItems(List<OrderItem> orderItems) {
        this.orderItems = orderItems;
        this.items = orderItems; // Keep both for compatibility
    }
    
    public List<OrderItem> getOrderItems() {
        return this.orderItems != null ? this.orderItems : this.items;
    }
    
    public void setTotalAmount(BigDecimal amount) {
        this.totalAmount = amount;
        this.total = amount.doubleValue(); // Keep both for compatibility
    }
    
    public BigDecimal getTotalAmount() {
        return this.totalAmount != null ? this.totalAmount : BigDecimal.valueOf(this.total);
    }
    
    public void setCreatedAt(LocalDateTime dateTime) {
        this.orderDate = dateTime;
        this.createdAt = dateTime != null ? dateTime.atZone(java.time.ZoneOffset.UTC).toInstant() : null;
    }
    
    public void setUpdatedAt(LocalDateTime dateTime) {
        this.updatedAt = dateTime != null ? dateTime.atZone(java.time.ZoneOffset.UTC).toInstant() : null;
    }
    
    // Convert string status to enum
    public void setStatus(OrderStatus status) {
        this.status = status.name();
    }
    
    public OrderStatus getStatusEnum() {
        try {
            return OrderStatus.valueOf(this.status);
        } catch (Exception e) {
            return OrderStatus.PENDING;
        }
    }
}