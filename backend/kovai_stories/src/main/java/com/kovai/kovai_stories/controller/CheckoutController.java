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
import java.util.UUID;

@RestController
@RequestMapping("/api/checkout")
@CrossOrigin(origins = {
    "http://localhost:3000", 
    "http://localhost:5173",
    "https://kovai-stories.vercel.app",
    "https://kovaistories.com"
})
public class CheckoutController {
    
    @Autowired
    private OrderRepository orderRepository;
    
    @Autowired
    private ProductRepository productRepository;
    
    @PostMapping("/place-order")
    public ResponseEntity<?> placeOrder(@RequestBody Map<String, Object> orderData) {
        try {
            System.out.println("=== PLACE ORDER DEBUG ===");
            System.out.println("Full order data received: " + orderData);
            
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
                    String productName = extractString(itemData.get("productName"));
                    Integer quantity = extractInteger(itemData.get("quantity"));
                    BigDecimal price = extractBigDecimal(itemData.get("price"));
                    String selectedSize = extractString(itemData.get("selectedSize"));
                    String selectedColor = extractString(itemData.get("selectedColor")); // ✅ Extract color
                    
                    System.out.println("Processing item - ID: " + productId + ", Name: " + productName + ", Qty: " + quantity + ", Price: " + price + ", Size: " + selectedSize);
                    
                    if (productId != null && quantity != null && price != null) {
                        OrderItem item = new OrderItem();
                        item.setId(UUID.randomUUID().toString());
                        item.setProductId(productId);
                        item.setQuantity(quantity);
                        item.setPrice(price.doubleValue());
                        
                        // ✅ ENSURE product name is set properly
                        if (productName != null && !productName.isEmpty()) {
                            item.setProductName(productName);
                        } else {
                            // Fallback: fetch from database
                            Optional<Product> productOpt = productRepository.findById(productId);
                            if (productOpt.isPresent()) {
                                item.setProductName(productOpt.get().getTitle());
                            } else {
                                item.setProductName("Product " + productId);
                            }
                        }
                        
                        // ✅ ENSURE size and color are set
                        if (selectedSize != null && !selectedSize.isEmpty()) {
                            item.setSize(selectedSize);
                        }
                        if (selectedColor != null && !selectedColor.isEmpty()) {
                            item.setColor(selectedColor);
                        }
                        
                        // ✅ Add these lines to copy discount info
                        Optional<Product> productOptForDiscount = productRepository.findById(productId);
                        if (productOptForDiscount.isPresent()) {
                            Product product = productOptForDiscount.get();
                            item.setDiscountedPrice(product.getDiscountedPrice());
                            item.setIsDiscountActive(product.getIsDiscountActive());
                            item.setDiscountPercentage(product.getDiscountPercentage());
                        }
                        
                        orderItems.add(item);
                        System.out.println("Successfully added item: " + item.getProductName() + " x" + item.getQuantity());
                    }
                }
            }
            
            order.setItems(orderItems);
            
            System.out.println("Order before saving - Items count: " + orderItems.size());
            
            Order savedOrder = orderRepository.save(order);
            
            System.out.println("Order saved with " + savedOrder.getItems().size() + " items");
            System.out.println("=== END PLACE ORDER DEBUG ===");
            
            // ✅ IMPROVED: Better response with all details
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Order placed successfully");
            response.put("orderId", savedOrder.getId());
            response.put("totalAmount", totalAmount);
            response.put("status", savedOrder.getStatus().toString());
            response.put("paymentMethod", savedOrder.getPaymentMethod().toString());
            response.put("paymentStatus", savedOrder.getPaymentStatus());
            response.put("itemsCount", orderItems.size());
            
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            System.err.println("Error in place order: " + e.getMessage());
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
