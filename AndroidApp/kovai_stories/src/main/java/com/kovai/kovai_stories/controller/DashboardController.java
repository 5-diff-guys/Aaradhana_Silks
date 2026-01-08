package com.kovai.kovai_stories.controller;

import com.kovai.kovai_stories.repository.OrderRepository;
import com.kovai.kovai_stories.repository.ProductRepository;
import com.kovai.kovai_stories.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.*;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    @Autowired
    private UserRepository userRepository;
    @Autowired
    private ProductRepository productRepository;
    @Autowired
    private OrderRepository orderRepository; // If you have an OrderRepository

    @GetMapping("/stats")
    public Map<String, Object> getStats() {
        long userCount = userRepository.count();
        long productCount = productRepository.count();
        long orderCount = orderRepository.count(); // If you have orders
        double totalRevenue = orderRepository.findAll().stream()
                .mapToDouble(order -> order.getTotal()) // Adjust field as per your Order model
                .sum();

        return Map.of(
                "users", userCount,
                "products", productCount,
                "orders", orderCount,
                "revenue", totalRevenue
        );
    }
}
