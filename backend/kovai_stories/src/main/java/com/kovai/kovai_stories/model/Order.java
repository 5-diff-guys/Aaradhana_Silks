package com.kovai.kovai_stories.model;

import lombok.Data;
import java.time.Instant;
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
}