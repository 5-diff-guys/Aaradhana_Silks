package com.kovai.kovai_stories.controller;

import com.kovai.kovai_stories.model.Order;
import com.kovai.kovai_stories.model.OrderItem;
import com.kovai.kovai_stories.model.Product;
import com.kovai.kovai_stories.model.User;
import com.kovai.kovai_stories.repository.OrderRepository;
import com.kovai.kovai_stories.repository.ProductRepository;
import com.kovai.kovai_stories.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/orders")
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:5173"})
public class OrderController {
    
    @Autowired
    private OrderRepository orderRepository;
    
    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private ProductRepository productRepository;
    
    // Create a new order
    @PostMapping
    public Order createOrder(@RequestBody Order order) {
        order.setCreatedAt(LocalDateTime.now());
        order.setStatus(Order.OrderStatus.valueOf("PENDING"));  // Use String instead of enum
        // Optionally, recalculate total here
        double total = order.getItems().stream()
                .mapToDouble(item -> item.getPrice() * item.getQuantity())
                .sum();
        order.setTotal(total);
        return orderRepository.save(order);
    }

    // Get all orders (for admin) - renamed to avoid duplicate
    @GetMapping("/list")
    public List<Order> listAllOrders() {
        return orderRepository.findAll();  // Use simple findAll()
    }

    // Get orders for a specific user
    @GetMapping("/user/{userId}")
    public List<Order> getOrdersByUser(@PathVariable String userId) {
        return orderRepository.findByUserIdOrderByCreatedAtDesc(userId);
    }
    
    @PostMapping("/create")
    public ResponseEntity<?> createOrder(@RequestBody Map<String, Object> orderData) {
        try {
            // ✅ SAFE extraction with null checks
            String userId = extractString(orderData.get("userId"));
            String customerName = extractString(orderData.get("customerName"));
            String customerEmail = extractString(orderData.get("customerEmail"));
            String customerPhone = extractString(orderData.get("customerPhone"));
            String shippingAddress = extractString(orderData.get("shippingAddress"));
            String paymentMethodStr = extractString(orderData.get("paymentMethod"));
            
            // ✅ SAFE number extraction
            BigDecimal totalAmount = extractBigDecimal(orderData.get("totalAmount"));
            
            // ✅ SAFE list extraction
            List<Map<String, Object>> orderItemsData = extractOrderItems(orderData.get("orderItems"));
            
            Order order = new Order();
            order.setId("KS" + System.currentTimeMillis());
            order.setUserId(userId);
            order.setCustomerName(customerName);
            order.setCustomerEmail(customerEmail);
            order.setCustomerPhone(customerPhone);
            order.setShippingAddress(shippingAddress);
            order.setTotal(totalAmount != null ? totalAmount.doubleValue() : 0.0);
            order.setStatus(Order.OrderStatus.CONFIRMED);
            order.setCreatedAt(LocalDateTime.now());
            order.setUpdatedAt(LocalDateTime.now());
            
            // ✅ Set payment method safely
            if (paymentMethodStr != null && !paymentMethodStr.isEmpty()) {
                try {
                    order.setPaymentMethod(Order.PaymentMethod.valueOf(paymentMethodStr.toUpperCase()));
                } catch (IllegalArgumentException e) {
                    order.setPaymentMethod(Order.PaymentMethod.COD); // Default, update 'COD' to your actual enum value if different
                }
            }
            
            List<OrderItem> orderItems = new ArrayList<>();
            if (orderItemsData != null) {
                for (Map<String, Object> itemData : orderItemsData) {
                    String productId = extractString(itemData.get("productId"));
                    Integer quantity = extractInteger(itemData.get("quantity"));
                    BigDecimal price = extractBigDecimal(itemData.get("price"));
                    
                    if (productId != null && quantity != null && price != null) {
                        Optional<Product> productOpt = productRepository.findById(productId);
                        
                        OrderItem orderItem = new OrderItem();
                        orderItem.setId("ITEM" + System.currentTimeMillis() + "_" + Math.random());
                        orderItem.setProductId(productId);
                        orderItem.setQuantity(quantity);
                        orderItem.setPrice(price);
                        
                        if (productOpt.isPresent()) {
                            orderItem.setProductName(productOpt.get().getTitle());
                        }
                        
                        // ✅ Handle size if present
                        String size = extractString(itemData.get("size"));
                        if (size != null) {
                            orderItem.setSize(size);
                        }
                        
                        orderItems.add(orderItem);
                    }
                }
            }
            
            order.setItems(orderItems); // Make sure this matches your Order model field name
            
            Order savedOrder = orderRepository.save(order);
            
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Order placed successfully");
            response.put("orderId", savedOrder.getId());
            response.put("totalAmount", totalAmount);
            response.put("status", "CONFIRMED");
            
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.badRequest()
                .body(Map.of("message", "Error creating order: " + e.getMessage()));
        }
    }
    
    @GetMapping("/user/{userId}/details")  // Changed endpoint - no conflict
    public ResponseEntity<List<Order>> getUserOrderDetails(@PathVariable String userId) {
        try {
            List<Order> orders = orderRepository.findByUserIdOrderByCreatedAtDesc(userId);
            return ResponseEntity.ok(orders);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }
    
    @GetMapping("/all")
    public ResponseEntity<List<Order>> getAllOrders() {
        try {
            List<Order> orders = orderRepository.findAll();  // Use simple findAll()
            return ResponseEntity.ok(orders);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }
    
    @GetMapping("/{orderId}")
    public ResponseEntity<Order> getOrderById(@PathVariable String orderId) {
        try {
            Optional<Order> orderOpt = orderRepository.findById(orderId);
            if (orderOpt.isPresent()) {
                Order order = orderOpt.get();
                // Debug log to see what data we have
                System.out.println("Order data: " + order);
                System.out.println("Items: " + order.getItems());
                System.out.println("OrderItems: " + order.getOrderItems());
                System.out.println("Payment Method: " + order.getPaymentMethod());
                return ResponseEntity.ok(order);
            } else {
                return ResponseEntity.notFound().build();
            }
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().build();
        }
    }
    
    // ✅ ADD these helper methods to your OrderController class:
    private String extractString(Object obj) {
        if (obj == null) return null;
        if (obj instanceof String) return (String) obj;
        if (obj instanceof Map) {
            // If it's a nested object, try to get a string representation
            Map<?, ?> map = (Map<?, ?>) obj;
            return map.toString(); // Or extract specific field
        }
        return obj.toString();
    }

    private BigDecimal extractBigDecimal(Object obj) {
        if (obj == null) return BigDecimal.ZERO;
        if (obj instanceof Number) {
            return new BigDecimal(obj.toString());
        }
        if (obj instanceof String) {
            try {
                return new BigDecimal((String) obj);
            } catch (NumberFormatException e) {
                return BigDecimal.ZERO;
            }
        }
        return BigDecimal.ZERO;
    }

    private Integer extractInteger(Object obj) {
        if (obj == null) return 0;
        if (obj instanceof Number) {
            return ((Number) obj).intValue();
        }
        if (obj instanceof String) {
            try {
                return Integer.parseInt((String) obj);
            } catch (NumberFormatException e) {
                return 0;
            }
        }
        return 0;
    }

    @SuppressWarnings("unchecked")
    private List<Map<String, Object>> extractOrderItems(Object obj) {
        if (obj == null) return new ArrayList<>();
        if (obj instanceof List) {
            return (List<Map<String, Object>>) obj;
        }
        return new ArrayList<>();
    }
}