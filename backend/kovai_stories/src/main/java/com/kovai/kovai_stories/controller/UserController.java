package com.kovai.kovai_stories.controller;

import com.kovai.kovai_stories.model.User;
import com.kovai.kovai_stories.repository.UserRepository;
import com.kovai.kovai_stories.util.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/users")
@CrossOrigin(origins = "*") // ⚠️ Restrict later for production
public class UserController {

    @Autowired
    private UserRepository userRepository;

    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    public static class ProductRequest {
        public String productId;
    }

    public static class ApiResponse {
        public String message;
        public ApiResponse(String message) { this.message = message; }
    }


    // ✅ Get all users
    @GetMapping
    public List<User> getAllUsers() {
        return userRepository.findAll();
    }
    @PostMapping("/create")
    public ResponseEntity<?> createUser(@RequestBody User user) {
        if (userRepository.findByEmail(user.getEmail()).isPresent())
            return new ResponseEntity<>(new ApiResponse("Email already exists"), HttpStatus.CONFLICT);

        user.setPassword(passwordEncoder.encode(user.getPassword()));
        User savedUser = userRepository.save(user);
        savedUser.setPassword(null);

        // ✅ Generate token for new user
        String token = JwtUtil.generateToken(savedUser);

        return new ResponseEntity<>(Map.of("user", savedUser, "token", token), HttpStatus.CREATED);
    }


    // ✅ Login user & return JWT
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody User loginRequest) {
        Optional<User> opt = userRepository.findByEmail(loginRequest.getEmail());
        if (opt.isEmpty())
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(new ApiResponse("Invalid email or password"));

        User u = opt.get();
        if (!passwordEncoder.matches(loginRequest.getPassword(), u.getPassword()))
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(new ApiResponse("Invalid email or password"));

        u.setPassword(null);
        String token = JwtUtil.generateToken(u); // ✅ pass User object
        return ResponseEntity.ok(Map.of("user", u, "token", token));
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

    // ✅ Add to cart
    @PostMapping("/{id}/cart/add")
    public ResponseEntity<?> addToCart(@PathVariable String id,
                                       @RequestBody ProductRequest request,
                                       Authentication authentication) {
        // Get the authenticated user's ID from the JWT token
        String authenticatedUserId = ((com.kovai.kovai_stories.config.JwtAuthenticationFilter.UserPrincipal) authentication.getPrincipal()).getId();
        
        // Only allow users to modify their own cart
        if (!authenticatedUserId.equals(id)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }

        Optional<User> opt = userRepository.findById(id);
        if (opt.isEmpty()) return ResponseEntity.status(HttpStatus.NOT_FOUND).build();

        User user = opt.get();
        if (!user.getCart().contains(request.productId)) user.getCart().add(request.productId);
        User updated = userRepository.save(user);
        updated.setPassword(null);
        return ResponseEntity.ok(updated);
    }

    // ✅ Remove from cart
    @PostMapping("/{id}/cart/remove")
    public ResponseEntity<?> removeFromCart(@PathVariable String id,
                                            @RequestBody ProductRequest request,
                                            Authentication authentication) {
        // Get the authenticated user's ID from the JWT token
        String authenticatedUserId = ((com.kovai.kovai_stories.config.JwtAuthenticationFilter.UserPrincipal) authentication.getPrincipal()).getId();
        
        // Only allow users to modify their own cart
        if (!authenticatedUserId.equals(id)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }

        Optional<User> opt = userRepository.findById(id);
        if (opt.isEmpty()) return ResponseEntity.status(HttpStatus.NOT_FOUND).build();

        User user = opt.get();
        user.getCart().removeIf(p -> p.equals(request.productId));
        User updated = userRepository.save(user);
        updated.setPassword(null);
        return ResponseEntity.ok(updated);
    }
}


