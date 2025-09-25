package com.kovai.kovai_stories.controller;

import com.kovai.kovai_stories.model.Order;
import com.kovai.kovai_stories.repository.OrderRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.List;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    @Autowired
    private OrderRepository orderRepository;

    // Create a new order
    @PostMapping
    public Order createOrder(@RequestBody Order order) {
        order.setCreatedAt(Instant.now());
        order.setStatus("PENDING");
        // Optionally, recalculate total here
        double total = order.getItems().stream()
                .mapToDouble(item -> item.getPrice() * item.getQuantity())
                .sum();
        order.setTotal(total);
        return orderRepository.save(order);
    }

    // Get all orders (for admin)
    @GetMapping
    public List<Order> getAllOrders() {
        return orderRepository.findAll();
    }

    // Get orders for a specific user
    @GetMapping("/user/{userId}")
    public List<Order> getOrdersByUser(@PathVariable String userId) {
        return orderRepository.findAll().stream()
                .filter(order -> userId.equals(order.getUserId()))
                .toList();
    }
}