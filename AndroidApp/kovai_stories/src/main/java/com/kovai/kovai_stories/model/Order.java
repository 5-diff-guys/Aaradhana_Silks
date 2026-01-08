package com.kovai.kovai_stories.model;

import lombok.Data;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.Field;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.index.CompoundIndexes;

import java.time.LocalDateTime;
import java.math.BigDecimal;
import java.util.List;

@Data
@Document(collection = "orders")
@CompoundIndexes({
        @CompoundIndex(name = "user_created_idx", def = "{'userId': 1, 'createdAt': -1}"),
        @CompoundIndex(name = "status_created_idx", def = "{'status': 1, 'createdAt': -1}"),
        @CompoundIndex(name = "payment_status_idx", def = "{'paymentStatus': 1, 'createdAt': -1}")
})
public class Order {
    @Id
    private String id;

    @Indexed
    private String userId;

    @Field("items")
    private List<OrderItem> items;

    private double total;

    @Indexed
    private OrderStatus status;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private String paymentStatus;
    private String customerName;

    @Indexed
    private String customerEmail;
    private String customerPhone;
    private String shippingAddress;
    private BigDecimal totalAmount;
    private PaymentMethod paymentMethod;
    private List<OrderItem> orderItems; // Keep for compatibility

    // ✅ Enums for better structure
    public enum OrderStatus {
        PENDING, CONFIRMED, PROCESSING, SHIPPED, OUT_FOR_DELIVERY, DELIVERED, CANCELLED
    }

    public enum PaymentMethod {
        COD, ONLINE, UPI
    }

    // ✅ FIXED - Helper methods for compatibility without conflicts
    public void setOrderItems(List<OrderItem> orderItems) {
        this.orderItems = orderItems;
        this.items = orderItems; // Keep both synchronized
    }

    public List<OrderItem> getOrderItems() {
        return this.orderItems != null ? this.orderItems : this.items;
    }

    // ✅ FIXED - Remove conflicting setters
    public void setTotalAmount(BigDecimal amount) {
        this.totalAmount = amount;
        if (amount != null) {
            this.total = amount.doubleValue();
        }
    }

    public BigDecimal getTotalAmount() {
        return this.totalAmount != null ? this.totalAmount : BigDecimal.valueOf(this.total);
    }

    // ✅ FIXED - Simplified status handling
    public void setStatus(OrderStatus status) {
        this.status = status;
    }

    public void setStatus(String statusStr) {
        if (statusStr != null) {
            try {
                this.status = OrderStatus.valueOf(statusStr.toUpperCase());
            } catch (IllegalArgumentException e) {
                this.status = OrderStatus.PENDING;
            }
        }
    }

    public String getStatusString() {
        return this.status != null ? this.status.name() : "PENDING";
    }

    // ✅ FIXED - Payment method handling
    public void setPaymentMethod(PaymentMethod method) {
        this.paymentMethod = method;
    }

    public void setPaymentMethod(String methodStr) {
        if (methodStr != null) {
            try {
                this.paymentMethod = PaymentMethod.valueOf(methodStr.toUpperCase());
            } catch (IllegalArgumentException e) {
                this.paymentMethod = PaymentMethod.COD;
            }
        }
    }

    // ✅ Cancellation fields
    private String cancellationReason;
    private LocalDateTime cancelledAt;

    // ✅ NEW: Tracking fields for email notifications
    private String expectedDelivery; // Expected delivery date
    private LocalDateTime confirmedAt;
    private LocalDateTime processingAt;
    private LocalDateTime shippedAt;
    private LocalDateTime outForDeliveryAt;
    private LocalDateTime deliveredAt;
}