package com.kovai.kovai_stories.controller;

import com.kovai.kovai_stories.model.Admin;
import com.kovai.kovai_stories.model.Order;
import com.kovai.kovai_stories.repository.AdminRepository;
import com.kovai.kovai_stories.repository.OrderRepository;
import com.kovai.kovai_stories.util.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.*;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    @Autowired
    private AdminRepository adminRepository;

    @Autowired
    private OrderRepository orderRepository;

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Admin loginRequest) {
        Admin admin = adminRepository.findByEmail(loginRequest.getEmail());
        if (admin == null)
            return ResponseEntity.status(401).body(Map.of("message", "Invalid credentials"));
        if (!loginRequest.getPassword().equals(admin.getPassword()))
            return ResponseEntity.status(401).body(Map.of("message", "Invalid credentials"));
        admin.setPassword(null);
        String token = JwtUtil.generateToken(admin);
        return ResponseEntity.ok(Map.of("admin", admin, "token", token));
    }

    @GetMapping("/orders/list")
    public ResponseEntity<List<Order>> getAllOrdersForAdmin() {
        try {
            List<Order> orders = orderRepository.findAll();
            return ResponseEntity.ok(orders);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @GetMapping("/orders/statistics")
    public ResponseEntity<Map<String, Object>> getOrderStatistics() {
        try {
            List<Order> allOrders = orderRepository.findAll();

            long totalOrders = allOrders.size();
            long pendingOrders = allOrders.stream()
                    .filter(order -> "PENDING".equals(order.getStatus()))
                    .count();
            long confirmedOrders = allOrders.stream()
                    .filter(order -> "CONFIRMED".equals(order.getStatus()))
                    .count();

            double totalRevenue = allOrders.stream()
                    .mapToDouble(Order::getTotal)
                    .sum();

            Map<String, Object> stats = new HashMap<>();
            stats.put("totalOrders", totalOrders);
            stats.put("pendingOrders", pendingOrders);
            stats.put("confirmedOrders", confirmedOrders);
            stats.put("totalRevenue", totalRevenue);

            return ResponseEntity.ok(stats);

        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Error fetching stats: " + e.getMessage()));
        }
    }
    // Add this method to your AdminController class

    @PutMapping("/orders/{orderId}/update-payment-status")
    public ResponseEntity<?> updatePaymentStatus(
            @PathVariable String orderId,
            @RequestBody Map<String, String> paymentData) {
        try {
            Optional<Order> orderOpt = orderRepository.findById(orderId);
            if (orderOpt.isEmpty()) {
                return ResponseEntity.notFound().build();
            }

            Order order = orderOpt.get();
            String newPaymentStatus = paymentData.get("paymentStatus");

            // Validate payment status values
            if (!Arrays.asList("PENDING", "COMPLETED", "FAILED").contains(newPaymentStatus)) {
                return ResponseEntity.badRequest()
                        .body(Map.of("message", "Invalid payment status. Use: PENDING, COMPLETED, or FAILED"));
            }

            // Update payment status
            order.setPaymentStatus(newPaymentStatus);
            order.setUpdatedAt(LocalDateTime.now());

            orderRepository.save(order);

            return ResponseEntity.ok(Map.of(
                    "message", "Payment status updated successfully",
                    "orderId", orderId,
                    "paymentStatus", newPaymentStatus
            ));

        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Error updating payment status: " + e.getMessage()));
        }
    }

    @PutMapping("/orders/{orderId}/update-status")
    public ResponseEntity<?> updateOrderStatus(
            @PathVariable String orderId,
            @RequestBody Map<String, String> statusData) {
        try {
            Optional<Order> orderOpt = orderRepository.findById(orderId);
            if (orderOpt.isPresent()) {
                Order order = orderOpt.get();
                String newStatus = statusData.get("status");

                order.setStatus(Order.OrderStatus.valueOf(newStatus));  // Convert String to Enum
                order.setUpdatedAt(LocalDateTime.now());  // ✅ FIXED - Use LocalDateTime directly

                orderRepository.save(order);

                return ResponseEntity.ok(Map.of(
                        "message", "Order status updated successfully",
                        "orderId", orderId,
                        "newStatus", newStatus
                ));
            } else {
                return ResponseEntity.notFound().build();
            }
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Error updating order: " + e.getMessage()));
        }
    }

    @GetMapping("/user-orders/test")
    public ResponseEntity<Map<String, Object>> testAuth() {
        Map<String, Object> response = new HashMap<>();
        response.put("message", "Admin authentication successful");
        response.put("timestamp", System.currentTimeMillis());
        return ResponseEntity.ok(response);
    }

    @GetMapping("/orders")
    public ResponseEntity<List<Order>> getAllOrders() {
        try {
            List<Order> orders = orderRepository.findAll();
            System.out.println("Found " + orders.size() + " orders in database");
            return ResponseEntity.ok(orders);
        } catch (Exception e) {
            System.err.println("Error fetching orders: " + e.getMessage());
            return ResponseEntity.ok(new ArrayList<>()); // Return empty list instead of error
        }
    }

    @GetMapping("/user-orders/users-summary")
    public ResponseEntity<List<Map<String, Object>>> getUsersOrderSummary() {
        try {
            List<Order> allOrders = orderRepository.findAll();
            System.out.println("Processing " + allOrders.size() + " orders for user summary");

            // Group orders by customer email
            Map<String, List<Order>> ordersByCustomer = new HashMap<>();
            for (Order order : allOrders) {
                String customerEmail = order.getCustomerEmail();
                if (customerEmail != null && !customerEmail.isEmpty()) {
                    ordersByCustomer.computeIfAbsent(customerEmail, k -> new ArrayList<>()).add(order);
                }
            }

            // Create summary for each customer
            List<Map<String, Object>> usersSummary = new ArrayList<>();
            for (Map.Entry<String, List<Order>> entry : ordersByCustomer.entrySet()) {
                String customerEmail = entry.getKey();
                List<Order> customerOrders = entry.getValue();

                // Calculate totals
                int totalOrders = customerOrders.size();
                double totalAmount = customerOrders.stream()
                        .mapToDouble(Order::getTotal)
                        .sum();

                long pendingOrders = customerOrders.stream()
                        .filter(order -> "PENDING".equals(order.getPaymentStatus()))
                        .count();

                // Get customer name from first order
                String customerName = customerOrders.get(0).getCustomerName();

                // Get last order date
                LocalDateTime lastOrderDate = customerOrders.stream()
                        .map(Order::getCreatedAt)
                        .filter(Objects::nonNull)
                        .max(LocalDateTime::compareTo)
                        .orElse(null);

                Map<String, Object> summary = new HashMap<>();
                summary.put("customerEmail", customerEmail);
                summary.put("customerName", customerName != null ? customerName : "N/A");
                summary.put("totalOrders", totalOrders);
                summary.put("totalAmount", totalAmount);
                summary.put("pendingOrders", pendingOrders);
                summary.put("pendingPayments", pendingOrders); // Same as pending orders for now
                summary.put("lastOrderDate", lastOrderDate);

                usersSummary.add(summary);
            }

            System.out.println("Generated summary for " + usersSummary.size() + " customers");
            return ResponseEntity.ok(usersSummary);

        } catch (Exception e) {
            System.err.println("Error fetching users summary: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.ok(new ArrayList<>()); // Return empty list instead of error
        }
    }
}