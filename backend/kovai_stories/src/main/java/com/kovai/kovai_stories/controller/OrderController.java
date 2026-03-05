package com.kovai.kovai_stories.controller;

import com.kovai.kovai_stories.model.Order;
import com.kovai.kovai_stories.model.OrderItem;
import com.kovai.kovai_stories.model.Product;
import com.kovai.kovai_stories.repository.OrderRepository;
import com.kovai.kovai_stories.repository.ProductRepository;
import com.kovai.kovai_stories.repository.UserRepository;
import com.kovai.kovai_stories.service.SendGridEmailService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/orders")
@CrossOrigin(origins = {
        "http://localhost:3000",
        "http://localhost:5173",
        "https://kovaistories.vercel.app",
        "https://kovaistories.com"
})
public class OrderController {

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private SendGridEmailService emailService;

    @Value("${admin.email}")
    private String adminEmail;

    // Get orders for a specific user
    @GetMapping("/user/{userId}")
    public List<Order> getOrdersByUser(@PathVariable String userId) {
        return orderRepository.findByUserIdOrderByCreatedAtDesc(userId);
    }

    @PostMapping("/create")
    public ResponseEntity<?> createOrder(@RequestBody Map<String, Object> orderData) {
        try {
            // Extract order data
            String userId = extractString(orderData.get("userId"));
            String customerName = extractString(orderData.get("customerName"));
            String customerEmail = extractString(orderData.get("customerEmail"));
            String customerPhone = extractString(orderData.get("customerPhone"));
            String shippingAddress = extractString(orderData.get("shippingAddress"));
            BigDecimal totalAmount = extractBigDecimal(orderData.get("totalAmount"));

            // Extract order items
            List<Map<String, Object>> orderItemsData = extractOrderItems(orderData.get("orderItems"));
            List<OrderItem> processedOrderItems = new ArrayList<>();

            if (orderItemsData != null && !orderItemsData.isEmpty()) {
                for (Map<String, Object> itemData : orderItemsData) {
                    String productId = extractString(itemData.get("productId"));
                    String productName = extractString(itemData.get("productName"));
                    Integer quantity = extractInteger(itemData.get("quantity"));
                    Double price = extractDouble(itemData.get("price"));
                    String selectedSize = extractString(itemData.get("selectedSize"));
                    String selectedColor = extractString(itemData.get("selectedColor"));

                    // Validate item data
                    if (productId != null && !productId.trim().isEmpty() && quantity != null && quantity > 0
                            && price != null && price > 0) {
                        OrderItem orderItem = new OrderItem();
                        orderItem.setId("ITEM_" + System.currentTimeMillis() + "_" + (int) (Math.random() * 1000));
                        orderItem.setProductId(productId);
                        orderItem.setProductName(productName != null ? productName : "Product " + productId);
                        orderItem.setQuantity(quantity);
                        orderItem.setPrice(price);
                        orderItem.setSize(selectedSize);
                        orderItem.setColor(selectedColor);

                        // Fetch product details to get the image
                        try {
                            Optional<Product> productOpt = productRepository.findById(productId);
                            if (productOpt.isPresent()) {
                                Product product = productOpt.get();
                                String imageUrl = product.getImageUrl();
                                orderItem.setImage(imageUrl != null ? imageUrl : "https://via.placeholder.com/120");
                            } else {
                                orderItem.setImage("https://via.placeholder.com/120");
                            }
                        } catch (Exception e) {
                            System.err.println("Error fetching product image: " + e.getMessage());
                            orderItem.setImage("https://via.placeholder.com/120");
                        }

                        processedOrderItems.add(orderItem);
                    }
                }
            }

            // Create order
            Order order = new Order();
            order.setId("KS" + System.currentTimeMillis());
            order.setUserId(userId);
            order.setCustomerName(customerName);
            order.setCustomerEmail(customerEmail);
            order.setCustomerPhone(customerPhone);
            order.setShippingAddress(shippingAddress);
            order.setTotalAmount(totalAmount);
            order.setStatus(Order.OrderStatus.CONFIRMED);
            order.setPaymentStatus("PENDING");
            order.setCreatedAt(LocalDateTime.now());
            order.setUpdatedAt(LocalDateTime.now());
            order.setConfirmedAt(LocalDateTime.now());
            order.setOrderItems(processedOrderItems);

            // Save order
            Order savedOrder = orderRepository.save(order);

            // ✅ Send confirmation email
            try {
                boolean emailSent = emailService.sendOrderStatusEmail(savedOrder, "NEW");
                if (emailSent) {
                    System.out.println("✅ Order confirmation email sent to: " + customerEmail);
                } else {
                    System.err.println("❌ Failed to send order confirmation email to: " + customerEmail);
                }
            } catch (Exception e) {
                System.err.println("⚠️ Exception while sending email: " + e.getMessage());
            }

            // ✅ Send admin notification
            try {
                emailService.sendNewOrderNotificationToAdmin(savedOrder, adminEmail);
                System.out.println("✅ Admin notification sent for order: " + savedOrder.getId());
            } catch (Exception e) {
                System.err.println("⚠️ Failed to send admin notification: " + e.getMessage());
            }

            return ResponseEntity.ok(Map.of(
                    "success", true,
                    "message", "Order placed successfully!",
                    "orderId", savedOrder.getId(),
                    "itemsCount", savedOrder.getOrderItems().size()));
        } catch (Exception e) {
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

                // ✅ Fetch product images for each order item
                if (order.getItems() != null) {
                    for (OrderItem item : order.getItems()) {
                        System.out.println("  Item: " + item.getProductName() + " x" + item.getQuantity());
                        System.out.println("  Product ID: " + item.getProductId());

                        // Fetch product details to get images
                        if (item.getProductId() != null) {
                            try {
                                Optional<Product> productOpt = productRepository.findById(item.getProductId());
                                if (productOpt.isPresent()) {
                                    Product product = productOpt.get();

                                    // Set images from product
                                    if (product.getImages() != null && !product.getImages().isEmpty()) {
                                        item.setImages(product.getImages());
                                        System.out.println("  ✅ Added " + product.getImages().size()
                                                + " images for product: " + product.getName());
                                        System.out.println("  First image: " + product.getImages().get(0));
                                    } else {
                                        System.out.println("  ⚠️ No images found for product: " + product.getName());
                                        // Set a placeholder
                                        item.setImage("https://placehold.co/100x100/png?text=No+Image");
                                    }

                                    // Also set discount info if available
                                    if (product.getIsDiscountActive() != null && product.getIsDiscountActive()) {
                                        item.setIsDiscountActive(true);
                                        item.setDiscountedPrice(product.getDiscountedPrice());
                                        item.setDiscountPercentage(product.getDiscountPercentage());
                                    }
                                } else {
                                    System.out.println("  ⚠️ Product not found with ID: " + item.getProductId());
                                    item.setImage("https://placehold.co/100x100/png?text=No+Image");
                                }
                            } catch (Exception e) {
                                System.err.println("  ⚠️ Error fetching product images: " + e.getMessage());
                                e.printStackTrace();
                                item.setImage("https://placehold.co/100x100/png?text=No+Image");
                            }
                        } else {
                            System.out.println("  ⚠️ Item has no product ID");
                            item.setImage("https://placehold.co/100x100/png?text=No+Image");
                        }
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

    // ✅ NEW: Update order status endpoint (for admin)
    @PutMapping("/{orderId}/status")
    public ResponseEntity<?> updateOrderStatus(
            @PathVariable String orderId,
            @RequestBody Map<String, String> request) {
        try {
            String newStatus = request.get("status");

            Optional<Order> orderOpt = orderRepository.findById(orderId);
            if (orderOpt.isEmpty()) {
                return ResponseEntity.notFound().build();
            }

            Order order = orderOpt.get();
            String previousStatus = order.getStatusString();

            // Update status
            order.setStatus(newStatus);
            order.setUpdatedAt(LocalDateTime.now());

            // Update timestamp based on status
            switch (newStatus.toUpperCase()) {
                case "CONFIRMED" -> order.setConfirmedAt(LocalDateTime.now());
                case "PROCESSING" -> order.setProcessingAt(LocalDateTime.now());
                case "SHIPPED" -> order.setShippedAt(LocalDateTime.now());
                case "OUT_FOR_DELIVERY" -> order.setOutForDeliveryAt(LocalDateTime.now());
                case "DELIVERED" -> order.setDeliveredAt(LocalDateTime.now());
                case "CANCELLED" -> order.setCancelledAt(LocalDateTime.now());
            }

            Order updatedOrder = orderRepository.save(order);

            // ✅ Send status update email
            try {
                boolean emailSent = emailService.sendOrderStatusEmail(updatedOrder, previousStatus);
                if (emailSent) {
                    System.out.println("✅ Status update email sent for order: " + orderId);
                } else {
                    System.err.println("❌ Failed to send status update email for order: " + orderId);
                }
            } catch (Exception e) {
                System.err.println("⚠️ Exception while sending email: " + e.getMessage());
            }

            return ResponseEntity.ok(Map.of(
                    "success", true,
                    "message", "Order status updated successfully",
                    "order", updatedOrder));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "Failed to update order status: " + e.getMessage()));
        }
    }

    @PutMapping("/{orderId}/update-payment-status")
    public ResponseEntity<?> updatePaymentStatus(
            @PathVariable String orderId,
            @RequestBody Map<String, String> request) {
        try {
            String newStatus = request.get("paymentStatus");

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

    @PutMapping("/{orderId}/cancel")
    public ResponseEntity<?> cancelOrder(@PathVariable String orderId, @RequestBody Map<String, String> payload) {
        try {
            Optional<Order> orderOpt = orderRepository.findById(orderId);

            if (!orderOpt.isPresent()) {
                return ResponseEntity.status(404).body(Map.of(
                        "success", false,
                        "message", "Order not found"));
            }

            Order order = orderOpt.get();

            // Check if order can be cancelled
            String currentStatus = order.getStatusString();
            List<String> cancellableStatuses = Arrays.asList("PENDING", "CONFIRMED", "PROCESSING");

            if (!cancellableStatuses.contains(currentStatus.toUpperCase())) {
                return ResponseEntity.status(400).body(Map.of(
                        "success", false,
                        "message", "Order cannot be cancelled. Current status: " + currentStatus));
            }

            // Update order status
            String previousStatus = order.getStatusString();
            order.setStatus("CANCELLED");
            String cancellationReason = payload.getOrDefault("reason", "Customer requested cancellation");
            order.setCancellationReason(cancellationReason);
            order.setCancelledAt(LocalDateTime.now());
            order.setUpdatedAt(LocalDateTime.now());

            Order cancelledOrder = orderRepository.save(order);

            // ✅ Send cancellation email
            try {
                boolean emailSent = emailService.sendOrderStatusEmail(cancelledOrder, previousStatus);
                if (emailSent) {
                    System.out.println("✅ Cancellation email sent for order: " + orderId);
                } else {
                    System.err.println("❌ Failed to send cancellation email for order: " + orderId);
                }
            } catch (Exception e) {
                System.err.println("⚠️ Exception while sending email: " + e.getMessage());
            }

            return ResponseEntity.ok(Map.of(
                    "success", true,
                    "message", "Order cancelled successfully",
                    "order", cancelledOrder));

        } catch (Exception e) {
            return ResponseEntity.status(500).body(Map.of(
                    "success", false,
                    "message", "Error cancelling order: " + e.getMessage()));
        }
    }

    // ✅ Helper methods
    private String extractString(Object obj) {
        if (obj == null)
            return null;
        if (obj instanceof String) {
            String str = (String) obj;
            return str.trim().isEmpty() ? null : str;
        }
        return obj.toString().trim();
    }

    private BigDecimal extractBigDecimal(Object obj) {
        if (obj == null)
            return BigDecimal.ZERO;
        if (obj instanceof BigDecimal)
            return (BigDecimal) obj;
        if (obj instanceof Number)
            return BigDecimal.valueOf(((Number) obj).doubleValue());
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
        if (obj == null)
            return 0;
        if (obj instanceof Integer)
            return (Integer) obj;
        if (obj instanceof Number)
            return ((Number) obj).intValue();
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
        if (obj == null)
            return 0.0;
        if (obj instanceof Double)
            return (Double) obj;
        if (obj instanceof Number)
            return ((Number) obj).doubleValue();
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