package com.kovai.kovai_stories.controller;

import com.kovai.kovai_stories.model.Admin;
import com.kovai.kovai_stories.model.Order;
import com.kovai.kovai_stories.repository.AdminRepository;
import com.kovai.kovai_stories.repository.OrderRepository;
import com.kovai.kovai_stories.util.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    @Autowired
    private AdminRepository adminRepository;

    @Autowired
    private OrderRepository orderRepository;

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Admin loginRequest) {
        Optional<Admin> opt = adminRepository.findByEmail(loginRequest.getEmail());
        if (opt.isEmpty())
            return ResponseEntity.status(401).body(Map.of("message", "Invalid credentials"));
        Admin admin = opt.get();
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
}