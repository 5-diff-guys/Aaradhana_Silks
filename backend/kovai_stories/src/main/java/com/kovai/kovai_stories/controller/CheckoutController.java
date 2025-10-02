package com.kovai.kovai_stories.controller;

import com.kovai.kovai_stories.model.Order;
import com.kovai.kovai_stories.model.OrderItem;
import com.kovai.kovai_stories.model.Product;
import com.kovai.kovai_stories.repository.OrderRepository;
import com.kovai.kovai_stories.repository.ProductRepository;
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
@RequestMapping("/api/checkout")
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:5173"})
public class CheckoutController {
    
    @Autowired
    private OrderRepository orderRepository;
    
    @Autowired
    private ProductRepository productRepository;
    
    @PostMapping("/place-order")
    public ResponseEntity<?> placeOrder(@RequestBody Map<String, Object> orderData) {
        try {
            // ✅ ADDED: Debug logging to see incoming data
            System.out.println("=== CHECKOUT DEBUG ===");
            System.out.println("Received order data: " + orderData);
            
            String userId = extractString(orderData.get("userId"));
            String customerName = extractString(orderData.get("customerName"));
            String customerEmail = extractString(orderData.get("customerEmail"));
            String customerPhone = extractString(orderData.get("customerPhone"));
            String shippingAddress = extractString(orderData.get("shippingAddress"));
            
            // ✅ ADDED: Extract payment method properly
            String paymentMethod = extractString(orderData.get("paymentMethod"));
            System.out.println("Payment method received: " + paymentMethod);
            
            BigDecimal totalAmount = extractBigDecimal(orderData.get("totalAmount"));
            List<Map<String, Object>> orderItemsData = extractOrderItems(orderData.get("orderItems"));
            
            // ✅ ADDED: Debug customer info
            System.out.println("Customer Name: " + customerName);
            System.out.println("Customer Email: " + customerEmail);
            System.out.println("Customer Phone: " + customerPhone);
            System.out.println("Order Items Data: " + orderItemsData);
            
            Order order = new Order();
            order.setId("KS" + System.currentTimeMillis());
            order.setUserId(userId);
            order.setCustomerName(customerName);
            order.setCustomerEmail(customerEmail);
            order.setCustomerPhone(customerPhone);
            order.setShippingAddress(shippingAddress);
            order.setTotal(totalAmount.doubleValue());
            
            // ✅ FIXED: Set payment method properly
            if ("COD".equalsIgnoreCase(paymentMethod) || "CASH_ON_DELIVERY".equalsIgnoreCase(paymentMethod)) {
                order.setPaymentMethod(Order.PaymentMethod.COD);
                order.setPaymentStatus("PENDING"); // ✅ COD payment pending until delivery
                order.setStatus(Order.OrderStatus.CONFIRMED); // Order confirmed but payment pending
            } else {
                order.setPaymentMethod(Order.PaymentMethod.ONLINE);
                order.setPaymentStatus("COMPLETED"); // Online payment completed
                order.setStatus(Order.OrderStatus.CONFIRMED);
            }
            
            order.setCreatedAt(LocalDateTime.now());
            order.setUpdatedAt(LocalDateTime.now());
            
            List<OrderItem> orderItems = new ArrayList<>();
            if (orderItemsData != null) {
                for (Map<String, Object> itemData : orderItemsData) {
                    String productId = extractString(itemData.get("productId"));
                    Integer quantity = extractInteger(itemData.get("quantity"));
                    BigDecimal price = extractBigDecimal(itemData.get("price"));
                    
                    // ✅ ADDED: Debug item data
                    System.out.println("Processing item - ID: " + productId + ", Qty: " + quantity + ", Price: " + price);
                    
                    if (productId != null && quantity != null && price != null) {
                        Optional<Product> productOpt = productRepository.findById(productId);
                        
                        OrderItem orderItem = new OrderItem();
                        orderItem.setId("ITEM" + System.currentTimeMillis() + "_" + Math.random());
                        orderItem.setProductId(productId);
                        orderItem.setQuantity(quantity);
                        
                        // ✅ FIXED: Ensure price is set correctly
                        if (price instanceof BigDecimal) {
                            orderItem.setPrice(price);
                        } else {
                            orderItem.setPrice(price);
                        }
                        
                        // ✅ IMPROVED: Better product name handling
                        if (productOpt.isPresent()) {
                            Product product = productOpt.get();
                            orderItem.setProductName(product.getTitle());
                            System.out.println("Found product: " + product.getTitle());
                        } else {
                            // ✅ ADDED: Fallback for product name
                            String fallbackName = extractString(itemData.get("productName"));
                            if (fallbackName != null) {
                                orderItem.setProductName(fallbackName);
                            } else {
                                orderItem.setProductName("Product " + productId);
                            }
                            System.out.println("Product not found, using fallback name");
                        }
                        
                        String size = extractString(itemData.get("size"));
                        if (size != null) {
                            orderItem.setSize(size);
                        }
                        
                        orderItems.add(orderItem);
                        System.out.println("Added item: " + orderItem.getProductName() + " x " + orderItem.getQuantity());
                    }
                }
            }
            
            order.setItems(orderItems);
            
            // ✅ ADDED: Debug before saving
            System.out.println("Order before saving:");
            System.out.println("- Items count: " + orderItems.size());
            System.out.println("- Payment method: " + order.getPaymentMethod());
            System.out.println("- Payment status: " + order.getPaymentStatus());
            System.out.println("- Customer: " + order.getCustomerName());
            
            Order savedOrder = orderRepository.save(order);
            
            // ✅ IMPROVED: Better response with all details
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Order placed successfully");
            response.put("orderId", savedOrder.getId());
            response.put("totalAmount", totalAmount);
            response.put("status", savedOrder.getStatus().toString());
            response.put("paymentMethod", savedOrder.getPaymentMethod().toString());
            response.put("paymentStatus", savedOrder.getPaymentStatus());
            response.put("itemsCount", orderItems.size());
            
            System.out.println("Order saved successfully with ID: " + savedOrder.getId());
            System.out.println("=== END CHECKOUT DEBUG ===");
            
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            System.out.println("=== CHECKOUT ERROR ===");
            e.printStackTrace();
            return ResponseEntity.badRequest()
                .body(Map.of("message", "Error creating order: " + e.getMessage()));
        }
    }
    
    // ✅ IMPROVED: Better string extraction with null handling
    private String extractString(Object obj) {
        if (obj == null) return null;
        if (obj instanceof String) return (String) obj;
        return obj.toString();
    }

    // ✅ IMPROVED: Better BigDecimal extraction
    private BigDecimal extractBigDecimal(Object obj) {
        if (obj == null) return BigDecimal.ZERO;
        if (obj instanceof BigDecimal) return (BigDecimal) obj;
        if (obj instanceof Number) return BigDecimal.valueOf(((Number) obj).doubleValue());
        if (obj instanceof String) {
            try {
                return new BigDecimal((String) obj);
            } catch (NumberFormatException e) {
                return BigDecimal.ZERO;
            }
        }
        return BigDecimal.ZERO;
    }

    // ✅ IMPROVED: Better integer extraction
    private Integer extractInteger(Object obj) {
        if (obj == null) return 0;
        if (obj instanceof Integer) return (Integer) obj;
        if (obj instanceof Number) return ((Number) obj).intValue();
        if (obj instanceof String) {
            try {
                return Integer.parseInt((String) obj);
            } catch (NumberFormatException e) {
                return 0;
            }
        }
        return 0;
    }

    // ✅ IMPROVED: Better list extraction with null safety
    @SuppressWarnings("unchecked")
    private List<Map<String, Object>> extractOrderItems(Object obj) {
        if (obj == null) return new ArrayList<>();
        if (obj instanceof List) return (List<Map<String, Object>>) obj;
        return new ArrayList<>();
    }
}
