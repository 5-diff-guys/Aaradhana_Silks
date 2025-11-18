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
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Arrays;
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
    
    // Get orders for a specific user
    @GetMapping("/user/{userId}")
    public List<Order> getOrdersByUser(@PathVariable String userId) {
        return orderRepository.findByUserIdOrderByCreatedAtDesc(userId);
    }
    
    @PostMapping("/create")
    public ResponseEntity<?> createOrder(@RequestBody Map<String, Object> orderData) {
        try {
            System.out.println("=== ORDER CREATION DEBUG START ===");
            System.out.println("FULL REQUEST BODY: " + orderData);
            
            // ✅ Extract order data
            String userId = extractString(orderData.get("userId"));
            String customerName = extractString(orderData.get("customerName"));
            String customerEmail = extractString(orderData.get("customerEmail"));
            String customerPhone = extractString(orderData.get("customerPhone"));
            String shippingAddress = extractString(orderData.get("shippingAddress"));
            String paymentMethodStr = extractString(orderData.get("paymentMethod"));
            BigDecimal totalAmount = extractBigDecimal(orderData.get("totalAmount"));
            
            System.out.println("Extracted userId: " + userId);
            System.out.println("Extracted customerName: " + customerName);
            System.out.println("Extracted totalAmount: " + totalAmount);
            System.out.println("Extracted paymentMethod: " + paymentMethodStr);
            
            // ✅ CRITICAL - Extract order items with detailed logging
            Object orderItemsObj = orderData.get("orderItems");
            System.out.println("Raw orderItems object: " + orderItemsObj);
            System.out.println("OrderItems object type: " + (orderItemsObj != null ? orderItemsObj.getClass().getName() : "null"));
            
            List<Map<String, Object>> orderItemsData = extractOrderItems(orderItemsObj);
            System.out.println("Extracted orderItems list: " + orderItemsData);
            System.out.println("OrderItems count: " + (orderItemsData != null ? orderItemsData.size() : 0));
            
            if (orderItemsData != null) {
                for (int i = 0; i < orderItemsData.size(); i++) {
                    System.out.println("Item " + i + ": " + orderItemsData.get(i));
                }
            }
            
            // ✅ CRITICAL - Process items FIRST before creating order
            List<OrderItem> processedOrderItems = new ArrayList<>();
            
            if (orderItemsData != null && !orderItemsData.isEmpty()) {
                System.out.println("Processing " + orderItemsData.size() + " items...");
                
                for (int i = 0; i < orderItemsData.size(); i++) {
                    Map<String, Object> itemData = orderItemsData.get(i);
                    System.out.println("Processing item " + i + ": " + itemData);
                    
                    String productId = extractString(itemData.get("productId"));
                    String productName = extractString(itemData.get("productName"));
                    Integer quantity = extractInteger(itemData.get("quantity"));
                    Double price = extractDouble(itemData.get("price"));
                    String selectedSize = extractString(itemData.get("selectedSize"));
                    String selectedColor = extractString(itemData.get("selectedColor"));
                    
                    System.out.println("Item values - ProductId: " + productId + ", Name: " + productName + ", Qty: " + quantity + ", Price: " + price + ", Size: " + selectedSize);
                    
                    // ✅ Validate item data
                    if (productId != null && !productId.trim().isEmpty() && 
                        quantity != null && quantity > 0 && 
                        price != null && price > 0) {
                        
                        OrderItem orderItem = new OrderItem();
                        orderItem.setId("ITEM_" + System.currentTimeMillis() + "_" + i + "_" + (int)(Math.random() * 1000));
                        orderItem.setProductId(productId);
                        orderItem.setQuantity(quantity);
                        orderItem.setPrice(price != null ? price : 0.0);
                        
                        // ✅ Set product name - try multiple sources
                        if (productName != null && !productName.trim().isEmpty()) {
                            orderItem.setProductName(productName);
                            System.out.println("✅ Using provided product name: " + productName);
                        } else {
                            // Try to fetch from database
                            try {
                                Optional<Product> productOpt = productRepository.findById(productId);
                                if (productOpt.isPresent()) {
                                    Product product = productOpt.get();
                                    String dbName = product.getName();
                                    if (dbName == null || dbName.trim().isEmpty()) {
                                        dbName = product.getTitle();
                                    }
                                    orderItem.setProductName(dbName != null ? dbName : "Product " + productId);
                                    System.out.println("✅ Fetched product name from DB: " + dbName);
                                } else {
                                    orderItem.setProductName("Product " + productId);
                                    System.out.println("⚠️ Product not found in DB, using fallback name");
                                }
                            } catch (Exception e) {
                                System.err.println("❌ Error fetching product: " + e.getMessage());
                                orderItem.setProductName("Product " + productId);
                            }
                        }
                        
                        // ✅ Set additional properties
                        if (selectedSize != null && !selectedSize.trim().isEmpty()) {
                            orderItem.setSize(selectedSize);
                        }
                        if (selectedColor != null && !selectedColor.trim().isEmpty()) {
                            orderItem.setColor(selectedColor);
                        }
                        
                        // ✅ Add discount info from Product
                        try {
                            Optional<Product> productOpt = productRepository.findById(productId);
                            if (productOpt.isPresent()) {
                                Product product = productOpt.get();
                                orderItem.setDiscountedPrice(product.getDiscountedPrice());
                                orderItem.setIsDiscountActive(product.getIsDiscountActive());
                                orderItem.setDiscountPercentage(product.getDiscountPercentage());
                            }
                        } catch (Exception e) {
                            System.err.println("Error fetching product for discount info: " + e.getMessage());
                        }
                        
                        // Set product image URL - use Supabase URL directly
                        try {
                            Optional<Product> productOpt = productRepository.findById(productId);
                            if (productOpt.isPresent()) {
                                Product product = productOpt.get();
                                String imageUrl = product.getImages() != null && !product.getImages().isEmpty() ? product.getImages().get(0) : "https://via.placeholder.com/120";
                                // orderItem.setImageUrl(imageUrl); // Use Supabase URL directly
                                // Fallback: Store imageUrl in a generic property if setImageUrl is not available
                                // For example, use a custom field or skip setting imageUrl
                                // Uncomment below if OrderItem has a setImage or similar method
                                // orderItem.setImage(imageUrl);
                                // Or add to a map if OrderItem supports extra properties
                                // orderItem.getExtraProperties().put("imageUrl", imageUrl);
                                // Otherwise, skip setting imageUrl
                            }
                        } catch (Exception e) {
                            System.err.println("Error fetching product image: " + e.getMessage());
                        }
                        
                        processedOrderItems.add(orderItem);
                        System.out.println("✅ Successfully processed item: " + orderItem.getProductName() + " x" + orderItem.getQuantity() + " @ ₹" + orderItem.getPrice());
                        
                    } else {
                        System.err.println("❌ Skipping invalid item - ProductId: " + productId + ", Quantity: " + quantity + ", Price: " + price);
                    }
                }
            } else {
                System.err.println("❌ WARNING: No order items found in request!");
            }
            
            System.out.println("✅ Total processed items: " + processedOrderItems.size());
            
            // ✅ Create order with all data
            Order order = new Order();
            order.setId("KS" + System.currentTimeMillis());
            order.setUserId(userId);
            order.setCustomerName(customerName);
            order.setCustomerEmail(customerEmail);
            order.setCustomerPhone(customerPhone);
            order.setShippingAddress(shippingAddress);
            order.setTotal(totalAmount != null ? totalAmount.doubleValue() : 0.0);
            order.setTotalAmount(totalAmount);
            order.setStatus(Order.OrderStatus.CONFIRMED);
            order.setPaymentStatus("PENDING");
            order.setCreatedAt(LocalDateTime.now());
            order.setUpdatedAt(LocalDateTime.now());
            
            // ✅ Set payment method
            if ("COD".equalsIgnoreCase(paymentMethodStr)) {
                order.setPaymentMethod(Order.PaymentMethod.COD);
            } else if ("ONLINE".equalsIgnoreCase(paymentMethodStr)) {
                order.setPaymentMethod(Order.PaymentMethod.ONLINE);
                order.setPaymentStatus("COMPLETED");
            }
            
            // ✅ CRITICAL - Set items in order
            order.setItems(processedOrderItems);
            order.setOrderItems(processedOrderItems); // Set both for compatibility
            
            System.out.println("Order prepared for saving:");
            System.out.println("- Order ID: " + order.getId());
            System.out.println("- User ID: " + order.getUserId());
            System.out.println("- Items count: " + (order.getItems() != null ? order.getItems().size() : 0));
            if (order.getItems() != null) {
                for (OrderItem item : order.getItems()) {
                    System.out.println("  * " + item.getProductName() + " (ID: " + item.getProductId() + ") x" + item.getQuantity() + " @ ₹" + item.getPrice());
                }
            }
            
            // ✅ Save order
            Order savedOrder = orderRepository.save(order);
            
            System.out.println("✅ Order saved successfully!");
            System.out.println("✅ Saved order ID: " + savedOrder.getId());
            System.out.println("✅ Saved order items count: " + (savedOrder.getItems() != null ? savedOrder.getItems().size() : 0));
            
            // ✅ VERIFICATION - Immediately fetch the saved order to verify
            Optional<Order> verificationOpt = orderRepository.findById(savedOrder.getId());
            if (verificationOpt.isPresent()) {
                Order verifiedOrder = verificationOpt.get();
                System.out.println("✅ VERIFICATION: Order found in DB");
                System.out.println("✅ VERIFICATION: Items in DB: " + (verifiedOrder.getItems() != null ? verifiedOrder.getItems().size() : 0));
                System.out.println("✅ VERIFICATION: OrderItems in DB: " + (verifiedOrder.getOrderItems() != null ? verifiedOrder.getOrderItems().size() : 0));
                
                if (verifiedOrder.getItems() != null && !verifiedOrder.getItems().isEmpty()) {
                    System.out.println("✅ VERIFICATION: Items are properly saved!");
                    for (OrderItem item : verifiedOrder.getItems()) {
                        System.out.println("  * DB Item: " + item.getProductName() + " x" + item.getQuantity());
                    }
                } else {
                    System.err.println("❌ VERIFICATION FAILED: Items are not saved in DB!");
                }
            } else {
                System.err.println("❌ VERIFICATION FAILED: Order not found after saving!");
            }
            
            System.out.println("=== ORDER CREATION DEBUG END ===");
            
            return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Order placed successfully!",
                "orderId", savedOrder.getId(),
                "itemsCount", savedOrder.getItems() != null ? savedOrder.getItems().size() : 0
            ));
            
        } catch (Exception e) {
            System.err.println("❌ CRITICAL ERROR in order creation: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.badRequest()
                    .body(Map.of("success", false, "message", "Error placing order: " + e.getMessage()));
        }
    }
    
    @GetMapping("/{orderId}")
    public ResponseEntity<Order> getOrderById(@PathVariable String orderId) {
        try {
            System.out.println("=== GET ORDER DEBUG ===");
            System.out.println("Fetching order with ID: " + orderId);
            
            Optional<Order> orderOpt = orderRepository.findById(orderId);
            if (orderOpt.isPresent()) {
                Order order = orderOpt.get();
                
                System.out.println("Found order: " + order.getId());
                System.out.println("Order items count: " + (order.getItems() != null ? order.getItems().size() : 0));
                
                if (order.getItems() != null) {
                    for (OrderItem item : order.getItems()) {
                        System.out.println("  Item: " + item.getProductName() + " x" + item.getQuantity());
                    }
                } else {
                    System.out.println("No items found in order");
                }
                
                return ResponseEntity.ok(order);
            } else {
                System.err.println("Order not found: " + orderId);
                return ResponseEntity.notFound().build();
            }
        } catch (Exception e) {
            System.err.println("Error fetching order: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.badRequest().build();
        }
    }
    
    @PutMapping("/{orderId}/update-payment-status")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> updatePaymentStatus(
        @PathVariable String orderId,
        @RequestBody Map<String, String> request
    ) {
        try {
            String newStatus = request.get("paymentStatus");
            String remarks = request.get("remarks");
            
            Optional<Order> orderOpt = orderRepository.findById(orderId);
            if (orderOpt.isEmpty()) {
                return ResponseEntity.notFound().build();
            }
            
            Order order = orderOpt.get();
            order.setPaymentStatus(newStatus);
            order.setUpdatedAt(LocalDateTime.now());
            
            Order updatedOrder = orderRepository.save(order);
            
            return ResponseEntity.ok(updatedOrder);
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                .body(Map.of("error", "Failed to update payment status"));
        }
    }
    
    // ✅ ADD THIS NEW METHOD - Don't change existing methods
    @PutMapping("/{orderId}/cancel")
    public ResponseEntity<?> cancelOrder(@PathVariable String orderId, @RequestBody Map<String, String> payload) {
        try {
            Optional<Order> orderOpt = orderRepository.findById(orderId);
            
            if (!orderOpt.isPresent()) {
                return ResponseEntity.status(404).body(Map.of(
                    "success", false,
                    "message", "Order not found"
                ));
            }

            Order order = orderOpt.get();
            
            // Check if order can be cancelled
            String currentStatus = order.getStatusString();
            List<String> cancellableStatuses = Arrays.asList("PENDING", "CONFIRMED", "PROCESSING");
            
            if (!cancellableStatuses.contains(currentStatus.toUpperCase())) {
                return ResponseEntity.status(400).body(Map.of(
                    "success", false,
                    "message", "Order cannot be cancelled. Current status: " + currentStatus
                ));
            }

            // Update order status
            order.setStatus("CANCELLED");
            String cancellationReason = payload.getOrDefault("reason", "Customer requested cancellation");
            order.setCancellationReason(cancellationReason);
            order.setCancelledAt(LocalDateTime.now());
            
            orderRepository.save(order);

            return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Order cancelled successfully",
                "order", order
            ));

        } catch (Exception e) {
            return ResponseEntity.status(500).body(Map.of(
                "success", false,
                "message", "Error cancelling order: " + e.getMessage()
            ));
        }
    }
    
    // ✅ Helper methods
    // ✅ Update helper methods with better validation

    private String extractString(Object obj) {
        if (obj == null) return null;
        if (obj instanceof String) {
            String str = (String) obj;
            return str.trim().isEmpty() ? null : str;
        }
        return obj.toString().trim();
    }

    private BigDecimal extractBigDecimal(Object obj) {
        if (obj == null) return BigDecimal.ZERO;
        if (obj instanceof BigDecimal) return (BigDecimal) obj;
        if (obj instanceof Number) return BigDecimal.valueOf(((Number) obj).doubleValue());
        if (obj instanceof String) {
            try {
                String str = ((String) obj).trim();
                return str.isEmpty() ? BigDecimal.ZERO : new BigDecimal(str);
            } catch (NumberFormatException e) {
                System.err.println("Error parsing BigDecimal from string: " + obj);
                return BigDecimal.ZERO;
            }
        }
        return BigDecimal.ZERO;
    }

    private Integer extractInteger(Object obj) {
        if (obj == null) return 0;
        if (obj instanceof Integer) return (Integer) obj;
        if (obj instanceof Number) return ((Number) obj).intValue();
        if (obj instanceof String) {
            try {
                String str = ((String) obj).trim();
                return str.isEmpty() ? 0 : Integer.parseInt(str);
            } catch (NumberFormatException e) {
                System.err.println("Error parsing Integer from string: " + obj);
                return 0;
            }
        }
        return 0;
    }

    private Double extractDouble(Object obj) {
        if (obj == null) return 0.0;
        if (obj instanceof Double) return (Double) obj;
        if (obj instanceof Number) return ((Number) obj).doubleValue();
        if (obj instanceof String) {
            try {
                String str = ((String) obj).trim();
                return str.isEmpty() ? 0.0 : Double.parseDouble(str);
            } catch (NumberFormatException e) {
                System.err.println("Error parsing Double from string: " + obj);
                return 0.0;
            }
        }
        return 0.0;
    }

    @SuppressWarnings("unchecked")
    private List<Map<String, Object>> extractOrderItems(Object obj) {
        System.out.println("Extracting order items from: " + obj);
        if (obj == null) {
            System.out.println("OrderItems object is null");
            return new ArrayList<>();
        }
        if (obj instanceof List) {
            List<?> list = (List<?>) obj;
            System.out.println("OrderItems is a List with size: " + list.size());
            try {
                return (List<Map<String, Object>>) obj;
            } catch (ClassCastException e) {
                System.err.println("Error casting orderItems list: " + e.getMessage());
                return new ArrayList<>();
            }
        }
        System.out.println("OrderItems is not a List, type: " + obj.getClass().getName());
        return new ArrayList<>();
    }
}