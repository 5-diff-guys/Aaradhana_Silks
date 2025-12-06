package com.kovai.kovai_stories.controller;

import com.kovai.kovai_stories.model.Product;
import com.kovai.kovai_stories.model.User;
import com.kovai.kovai_stories.repository.ProductRepository;
import com.kovai.kovai_stories.repository.UserRepository;
import com.kovai.kovai_stories.util.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.*;
import java.util.concurrent.ThreadLocalRandom;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import com.kovai.kovai_stories.service.EmailService;

@RestController
@RequestMapping("/api/users")
@CrossOrigin(origins = "*") // ⚠️ Restrict later for production
public class UserController {

    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private ProductRepository productRepository; // ✅ ADD THIS
    
    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    @Autowired
    private EmailService emailService;

    public static class ProductRequest {
        public String productId;
    }
    
    // Enhanced request classes for cart operations
    public static class CartItemRequest {
        public String productId;
        public int quantity = 1;
        public String selectedSize;
        public String selectedColor;
    }
    
    public static class CartUpdateRequest {
        public String productId;
        public int quantity;
        public String selectedSize;
        public String selectedColor;
    }

    public static class ApiResponse {
        public String message;
        public ApiResponse(String message) { this.message = message; }
    }
    
    // Helper method to normalize null and empty strings
    private String normalizeString(String value) {
        return (value == null || value.trim().isEmpty()) ? "" : value.trim();
    }


    // ✅ Get all users
    @GetMapping
    public List<User> getAllUsers() {
        return userRepository.findAll();
    }
    
    // Test endpoint to verify code reload
    @GetMapping("/test-reload")
    public ResponseEntity<String> testReload() {
        return ResponseEntity.ok("Code reloaded successfully - " + System.currentTimeMillis());
    }
    @PostMapping("/create")
    public ResponseEntity<?> createUser(@RequestBody User user) {
        if (userRepository.findByEmail(user.getEmail()).isPresent())
            return new ResponseEntity<>(new ApiResponse("Email already exists"), HttpStatus.CONFLICT);

        user.setPassword(passwordEncoder.encode(user.getPassword()));
        // Initialize verification status and code
        user.setEmailVerified(false);
        String code = String.format("%06d", ThreadLocalRandom.current().nextInt(0, 1000000));
        user.setEmailVerificationCode(code);
        user.setEmailVerificationExpiry(Date.from(Instant.now().plus(15, ChronoUnit.MINUTES)));

        User savedUser = userRepository.save(user);

        // Send verification code by email
        try {
            emailService.sendVerificationCode(savedUser.getEmail(), code);
        } catch (Exception e) {
            // proceed but inform client
            System.err.println("Failed to send verification email: " + e.getMessage());
        }

        return new ResponseEntity<>(Map.of(
                "message", "Signup successful. Please verify your email with the 6-digit code sent.",
                "email", savedUser.getEmail()
        ), HttpStatus.CREATED);
    }

    public static class VerifyRequest {
        public String email;
        public String code;
    }

    @PostMapping("/verify-email")
    public ResponseEntity<?> verifyEmail(@RequestBody VerifyRequest req) {
        if (req == null || req.email == null || req.code == null)
            return ResponseEntity.badRequest().body(new ApiResponse("Email and code are required"));

        Optional<User> opt = userRepository.findByEmail(req.email);
        if (opt.isEmpty())
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(new ApiResponse("User not found"));

        User u = opt.get();
        if (u.isEmailVerified())
            return ResponseEntity.ok(new ApiResponse("Email already verified"));

        if (u.getEmailVerificationExpiry() == null || u.getEmailVerificationExpiry().before(new Date())) {
            // Auto-remove unverified user if code expired
            try {
                userRepository.delete(u);
                System.out.println("🗑️ Removed unverified user due to expired code: " + u.getEmail());
            } catch (Exception ex) {
                System.err.println("Failed to remove unverified user: " + ex.getMessage());
            }
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(new ApiResponse("Verification code expired. Account removed. Please sign up again."));
        }

        if (!req.code.equals(u.getEmailVerificationCode())) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(new ApiResponse("Invalid verification code"));
        }

        u.setEmailVerified(true);
        u.setEmailVerificationCode(null);
        u.setEmailVerificationExpiry(null);
        userRepository.save(u);

        return ResponseEntity.ok(new ApiResponse("Email verified successfully"));
    }

    @PostMapping("/resend-verification")
    public ResponseEntity<?> resendVerification(@RequestBody Map<String, String> body) {
        String email = body.get("email");
        if (email == null)
            return ResponseEntity.badRequest().body(new ApiResponse("Email is required"));
        Optional<User> opt = userRepository.findByEmail(email);
        if (opt.isEmpty()) return ResponseEntity.status(HttpStatus.NOT_FOUND).body(new ApiResponse("User not found"));
        User u = opt.get();
        if (u.isEmailVerified()) return ResponseEntity.ok(new ApiResponse("Email already verified"));

        String code = String.format("%06d", ThreadLocalRandom.current().nextInt(0, 1000000));
        u.setEmailVerificationCode(code);
        u.setEmailVerificationExpiry(Date.from(Instant.now().plus(15, ChronoUnit.MINUTES)));
        userRepository.save(u);
        try { emailService.sendVerificationCode(u.getEmail(), code); } catch (Exception ignored) {}
        return ResponseEntity.ok(new ApiResponse("Verification code resent"));
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<?> forgotPassword(@RequestBody Map<String, String> body) {
        String email = body.get("email");
        if (email == null) return ResponseEntity.badRequest().body(new ApiResponse("Email is required"));
        Optional<User> opt = userRepository.findByEmail(email);
        if (opt.isEmpty()) return ResponseEntity.ok(new ApiResponse("If the email exists, a reset link has been sent"));
        User u = opt.get();
        u.setResetPasswordToken(UUID.randomUUID().toString());
        u.setResetPasswordExpiry(Date.from(Instant.now().plus(15, ChronoUnit.MINUTES)));
        userRepository.save(u);
        try { emailService.sendPasswordResetLink(u.getEmail(), u.getResetPasswordToken()); } catch (Exception ignored) {}
        return ResponseEntity.ok(new ApiResponse("If the email exists, a reset link has been sent"));
    }

    public static class ResetRequest {
        public String token;
        public String newPassword;
    }

    @PostMapping("/reset-password")
    public ResponseEntity<?> resetPassword(@RequestBody ResetRequest req) {
        if (req == null || req.token == null || req.newPassword == null)
            return ResponseEntity.badRequest().body(new ApiResponse("Token and newPassword are required"));

        Optional<User> opt = userRepository.findAll().stream()
                .filter(u -> req.token.equals(u.getResetPasswordToken()))
                .findFirst();
        if (opt.isEmpty()) return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(new ApiResponse("Invalid token"));
        User u = opt.get();
        if (u.getResetPasswordExpiry() == null || u.getResetPasswordExpiry().before(new Date()))
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(new ApiResponse("Token expired"));

        u.setPassword(passwordEncoder.encode(req.newPassword));
        u.setResetPasswordToken(null);
        u.setResetPasswordExpiry(null);
        userRepository.save(u);
        return ResponseEntity.ok(new ApiResponse("Password reset successful"));
    }


    // ✅ Login user & return JWT
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody User loginRequest) {
        Optional<User> opt = userRepository.findByEmail(loginRequest.getEmail());
        if (opt.isEmpty())
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(new ApiResponse("Invalid email or password"));

        User u = opt.get();
        if (!Boolean.TRUE.equals(u.isEmailVerified())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(new ApiResponse("Email not verified. Please verify your email."));
        }
        if (!passwordEncoder.matches(loginRequest.getPassword(), u.getPassword()))
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(new ApiResponse("Invalid email or password"));

        u.setPassword(null);
        String token = JwtUtil.generateToken(u); // ✅ pass User object
        return ResponseEntity.ok(Map.of("user", u, "token", token));
    }

    // ✅ Refresh JWT token
    @PostMapping("/refresh-token")
    public ResponseEntity<?> refreshToken(Authentication authentication) {
        try {
            // Get the authenticated user's ID from the JWT token
            String authenticatedUserId = ((com.kovai.kovai_stories.config.JwtAuthenticationFilter.UserPrincipal) authentication.getPrincipal()).getId();
            
            Optional<User> opt = userRepository.findById(authenticatedUserId);
            if (opt.isEmpty()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(new ApiResponse("User not found"));
            }

            User user = opt.get();
            user.setPassword(null);
            String newToken = JwtUtil.generateToken(user);
            
            return ResponseEntity.ok(Map.of("user", user, "token", newToken));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(new ApiResponse("Invalid token"));
        }
    }

    @GetMapping("/{id}/cart")
    public ResponseEntity<?> getCartForAdmin(@PathVariable String id, Authentication authentication) {
        // Get the authenticated user's ID from the JWT token
        String authenticatedUserId = ((com.kovai.kovai_stories.config.JwtAuthenticationFilter.UserPrincipal) authentication.getPrincipal()).getId();
        
        // Check if the user is accessing their own cart or if they're an admin
        boolean isAdmin = authentication.getAuthorities().stream()
                .anyMatch(auth -> auth.getAuthority().equals("ROLE_ADMIN"));
        
        if (!isAdmin && !authenticatedUserId.equals(id)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
        
        Optional<User> opt = userRepository.findById(id);
        if (opt.isEmpty()) return ResponseEntity.status(HttpStatus.NOT_FOUND).body("User not found");
        User u = opt.get();
        return ResponseEntity.ok(u);
    }

    // ✅ Add to cart (Enhanced with quantity, size, color support)
    @PostMapping("/{id}/cart/add")
    public ResponseEntity<?> addToCart(@PathVariable String id,
                                       @RequestBody CartItemRequest request,
                                       Authentication authentication) {
        String authenticatedUserId = ((com.kovai.kovai_stories.config.JwtAuthenticationFilter.UserPrincipal) authentication.getPrincipal()).getId();
        
        if (!authenticatedUserId.equals(id)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }

        Optional<User> opt = userRepository.findById(id);
        if (opt.isEmpty()) return ResponseEntity.status(HttpStatus.NOT_FOUND).build();

        User user = opt.get();
        List<User.CartItem> cart = user.getCart();
        
        // Check if item with same product, size, and color already exists
        Optional<User.CartItem> existingItem = cart.stream()
            .filter(item -> item.getProductId().equals(request.productId)
                    && Objects.equals(item.getSelectedSize(), request.selectedSize)
                    && Objects.equals(item.getSelectedColor(), request.selectedColor))
            .findFirst();
        
        if (existingItem.isPresent()) {
            // Update quantity of existing item
            existingItem.get().setQuantity(existingItem.get().getQuantity() + request.quantity);
        } else {
            // Add new cart item
            User.CartItem newItem = new User.CartItem(
                request.productId, 
                request.quantity, 
                request.selectedSize, 
                request.selectedColor
            );
            cart.add(newItem);
        }
        
        User updated = userRepository.save(user);
        updated.setPassword(null);
        return ResponseEntity.ok(updated);
    }
    
    // ✅ Legacy add to cart (for backward compatibility)
    @PostMapping("/{id}/cart/add-legacy")
    public ResponseEntity<?> addToCartLegacy(@PathVariable String id,
                                             @RequestBody ProductRequest request,
                                             Authentication authentication) {
        CartItemRequest enhancedRequest = new CartItemRequest();
        enhancedRequest.productId = request.productId;
        enhancedRequest.quantity = 1;
        return addToCart(id, enhancedRequest, authentication);
    }

    // ✅ Remove from cart (Enhanced) - Completely removes the item
    @PostMapping("/{id}/cart/remove-complete")
    public ResponseEntity<?> removeFromCart(@PathVariable String id,
                                            @RequestBody CartItemRequest request,
                                            Authentication authentication) {
        String authenticatedUserId = ((com.kovai.kovai_stories.config.JwtAuthenticationFilter.UserPrincipal) authentication.getPrincipal()).getId();
        
        if (!authenticatedUserId.equals(id)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }

        Optional<User> opt = userRepository.findById(id);
        if (opt.isEmpty()) return ResponseEntity.status(HttpStatus.NOT_FOUND).build();

        User user = opt.get();
        List<User.CartItem> cart = user.getCart();
        
        // Debug: Log the request and current cart contents
        System.out.println("Remove request: productId=" + request.productId + 
                         ", selectedSize=" + request.selectedSize + 
                         ", selectedColor=" + request.selectedColor);
        System.out.println("Current cart items:");
        for (User.CartItem item : cart) {
            System.out.println("  - productId=" + item.getProductId() + 
                             ", selectedSize=" + item.getSelectedSize() + 
                             ", selectedColor=" + item.getSelectedColor());
        }
        
        // Find and completely remove the specific item
        boolean removed = cart.removeIf(item -> 
            item.getProductId().equals(request.productId)
            && normalizeString(item.getSelectedSize()).equals(normalizeString(request.selectedSize))
            && normalizeString(item.getSelectedColor()).equals(normalizeString(request.selectedColor))
        );
        
        if (removed) {
            User updated = userRepository.save(user);
            updated.setPassword(null);
            return ResponseEntity.ok(updated);
        } else {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(new ApiResponse("Item not found in cart"));
        }
    }
    
    // ✅ Decrease cart item quantity by 1
    @PostMapping("/{id}/cart/decrease")
    public ResponseEntity<?> decreaseCartItemQuantity(@PathVariable String id,
                                                     @RequestBody CartItemRequest request,
                                                     Authentication authentication) {
        String authenticatedUserId = ((com.kovai.kovai_stories.config.JwtAuthenticationFilter.UserPrincipal) authentication.getPrincipal()).getId();
        
        if (!authenticatedUserId.equals(id)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }

        Optional<User> opt = userRepository.findById(id);
        if (opt.isEmpty()) return ResponseEntity.status(HttpStatus.NOT_FOUND).build();

        User user = opt.get();
        List<User.CartItem> cart = user.getCart();
        
        // Find and decrease quantity by 1 of the specific item
        Optional<User.CartItem> itemToUpdate = cart.stream()
            .filter(item -> item.getProductId().equals(request.productId)
                    && normalizeString(item.getSelectedSize()).equals(normalizeString(request.selectedSize))
                    && normalizeString(item.getSelectedColor()).equals(normalizeString(request.selectedColor)))
            .findFirst();
        
        if (itemToUpdate.isPresent()) {
            User.CartItem item = itemToUpdate.get();
            if (item.getQuantity() > 1) {
                // Decrease quantity by 1
                item.setQuantity(item.getQuantity() - 1);
            } else {
                // Remove item completely if quantity becomes 0
                cart.remove(item);
            }
            
            User updated = userRepository.save(user);
            updated.setPassword(null);
            return ResponseEntity.ok(updated);
        } else {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(new ApiResponse("Item not found in cart"));
        }
    }
    
    // ✅ Legacy remove from cart (for backward compatibility)
    @PostMapping("/{id}/cart/remove-legacy")
    public ResponseEntity<?> removeFromCartLegacy(@PathVariable String id,
                                                 @RequestBody ProductRequest request,
                                                 Authentication authentication) {
        CartItemRequest enhancedRequest = new CartItemRequest();
        enhancedRequest.productId = request.productId;
        return removeFromCart(id, enhancedRequest, authentication);
    }
    
    // ✅ Update cart item quantity
    @PostMapping("/{id}/cart/update")
    public ResponseEntity<?> updateCartItemQuantity(@PathVariable String id,
                                                   @RequestBody CartUpdateRequest request,
                                                   Authentication authentication) {
        String authenticatedUserId = ((com.kovai.kovai_stories.config.JwtAuthenticationFilter.UserPrincipal) authentication.getPrincipal()).getId();
        
        if (!authenticatedUserId.equals(id)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }

        Optional<User> opt = userRepository.findById(id);
        if (opt.isEmpty()) return ResponseEntity.status(HttpStatus.NOT_FOUND).build();

        User user = opt.get();
        List<User.CartItem> cart = user.getCart();
        
        // Find the specific cart item to update
        Optional<User.CartItem> itemToUpdate = cart.stream()
            .filter(item -> item.getProductId().equals(request.productId)
                    && normalizeString(item.getSelectedSize()).equals(normalizeString(request.selectedSize))
                    && normalizeString(item.getSelectedColor()).equals(normalizeString(request.selectedColor)))
            .findFirst();
        
        if (itemToUpdate.isPresent()) {
            if (request.quantity <= 0) {
                // Remove item if quantity is 0 or negative
                cart.remove(itemToUpdate.get());
            } else {
                // Update quantity
                itemToUpdate.get().setQuantity(request.quantity);
            }
            
            User updated = userRepository.save(user);
            updated.setPassword(null);
            return ResponseEntity.ok(updated);
        }
        
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(new ApiResponse("Item not found in cart"));
    }
    
    // ✅ ADD THESE WISHLIST ENDPOINTS
    
    // Get user's wishlist with product details
    @GetMapping("/{id}/wishlist")
    public ResponseEntity<?> getWishlist(@PathVariable String id, Authentication authentication) {
        String authenticatedUserId = ((com.kovai.kovai_stories.config.JwtAuthenticationFilter.UserPrincipal) authentication.getPrincipal()).getId();
        
        if (!authenticatedUserId.equals(id)) {
            return ResponseEntity.status(403).body(Map.of("message", "Unauthorized"));
        }

        Optional<User> opt = userRepository.findById(id);
        if (opt.isEmpty()) {
            return ResponseEntity.status(404).body(Map.of("message", "User not found"));
        }

        User user = opt.get();
        List<String> wishlistIds = user.getWishlist();
        
        // Fetch full product details for wishlist items
        List<Product> wishlistProducts = productRepository.findAllById(wishlistIds);
        
        return ResponseEntity.ok(wishlistProducts);
    }
    
    // Add product to wishlist
    @PostMapping("/{id}/wishlist")
    public ResponseEntity<?> addToWishlist(@PathVariable String id,
                                          @RequestBody Map<String, String> request,
                                          Authentication authentication) {
        String authenticatedUserId = ((com.kovai.kovai_stories.config.JwtAuthenticationFilter.UserPrincipal) authentication.getPrincipal()).getId();
        
        if (!authenticatedUserId.equals(id)) {
            return ResponseEntity.status(403).body(Map.of("message", "Unauthorized"));
        }

        String productId = request.get("productId");
        
        Optional<User> opt = userRepository.findById(id);
        if (opt.isEmpty()) {
            return ResponseEntity.status(404).body(Map.of("message", "User not found"));
        }

        User user = opt.get();
        List<String> wishlist = user.getWishlist();
        
        // Check if product already in wishlist
        if (wishlist.contains(productId)) {
            return ResponseEntity.ok(Map.of("message", "Product already in wishlist"));
        }
        
        // Add to wishlist
        wishlist.add(productId);
        user.setWishlist(wishlist);
        userRepository.save(user);
        
        return ResponseEntity.ok(Map.of(
            "message", "Added to wishlist",
            "wishlistCount", wishlist.size()
        ));
    }
    
    // Remove product from wishlist
    @DeleteMapping("/{id}/wishlist/{productId}")
    public ResponseEntity<?> removeFromWishlist(@PathVariable String id,
                                               @PathVariable String productId,
                                               Authentication authentication) {
        String authenticatedUserId = ((com.kovai.kovai_stories.config.JwtAuthenticationFilter.UserPrincipal) authentication.getPrincipal()).getId();
        
        if (!authenticatedUserId.equals(id)) {
            return ResponseEntity.status(403).body(Map.of("message", "Unauthorized"));
        }

        Optional<User> opt = userRepository.findById(id);
        if (opt.isEmpty()) {
            return ResponseEntity.status(404).body(Map.of("message", "User not found"));
        }

        User user = opt.get();
        List<String> wishlist = user.getWishlist();
        
        // Remove from wishlist
        boolean removed = wishlist.remove(productId);
        
        if (removed) {
            user.setWishlist(wishlist);
            userRepository.save(user);
            return ResponseEntity.ok(Map.of(
                "message", "Removed from wishlist",
                "wishlistCount", wishlist.size()
            ));
        } else {
            return ResponseEntity.ok(Map.of("message", "Product not in wishlist"));
        }
    }
    
    // Check if product is in wishlist
    @GetMapping("/{id}/wishlist/check/{productId}")
    public ResponseEntity<?> checkWishlist(@PathVariable String id,
                                          @PathVariable String productId,
                                          Authentication authentication) {
        String authenticatedUserId = ((com.kovai.kovai_stories.config.JwtAuthenticationFilter.UserPrincipal) authentication.getPrincipal()).getId();
        
        if (!authenticatedUserId.equals(id)) {
            return ResponseEntity.status(403).body(Map.of("message", "Unauthorized"));
        }

        Optional<User> opt = userRepository.findById(id);
        if (opt.isEmpty()) {
            return ResponseEntity.status(404).body(Map.of("message", "User not found"));
        }

        User user = opt.get();
        boolean inWishlist = user.getWishlist().contains(productId);
        
        return ResponseEntity.ok(Map.of("inWishlist", inWishlist));
    }

    // Update user profile
    @PutMapping("/update-profile")
    public ResponseEntity<?> updateProfile(Authentication authentication, @RequestBody Map<String, String> updateRequest) {
        String authenticatedUserId = ((com.kovai.kovai_stories.config.JwtAuthenticationFilter.UserPrincipal) authentication.getPrincipal()).getId();

        Optional<User> opt = userRepository.findById(authenticatedUserId);
        if (opt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", "User not found"));
        }

        User user = opt.get();
        // Update fields
        user.setName(updateRequest.getOrDefault("name", user.getName()));
        user.setPhone(updateRequest.getOrDefault("phone", user.getPhone()));
        user.setAddress(updateRequest.getOrDefault("address", user.getAddress()));
        user.setCity(updateRequest.getOrDefault("city", user.getCity()));
        user.setState(updateRequest.getOrDefault("state", user.getState()));
        user.setPincode(updateRequest.getOrDefault("pincode", user.getPincode()));

        userRepository.save(user);
        user.setPassword(null); // Don't expose password

        return ResponseEntity.ok(Map.of("message", "Profile updated successfully", "user", user));
    }
}


