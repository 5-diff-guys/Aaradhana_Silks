package com.kovai.kovai_stories.controller;

import com.kovai.kovai_stories.model.User;
import com.kovai.kovai_stories.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Optional;

@RestController
@RequestMapping("/api/users")
@CrossOrigin(origins = "*") // ⚠️ Restrict later for production
public class UserController {

    @Autowired
    private UserRepository userRepository;

    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    // DTO for cart operations
    public static class ProductRequest {
        public String productId;
    }

    // DTO for error messages
    public static class ApiResponse {
        public String message;
        public ApiResponse(String message) {
            this.message = message;
        }
    }

    // ✅ Register user
    @PostMapping("/create")
    public ResponseEntity<?> createUser(@RequestBody User user) {
        if (userRepository.findByEmail(user.getEmail()).isPresent()) {
            return new ResponseEntity<>(new ApiResponse("Email already exists"), HttpStatus.CONFLICT);
        }

        user.setPassword(passwordEncoder.encode(user.getPassword())); // always store bcrypt
        User savedUser = userRepository.save(user);
        savedUser.setPassword(null);

        return new ResponseEntity<>(savedUser, HttpStatus.CREATED);
    }

    // ✅ Login user
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody User loginRequest) {
        Optional<User> opt = userRepository.findByEmail(loginRequest.getEmail());

        if (opt.isEmpty()) {
            return new ResponseEntity<>(new ApiResponse("Invalid email or password"), HttpStatus.UNAUTHORIZED);
        }

        User u = opt.get();
        String rawPassword = loginRequest.getPassword();
        String storedPassword = u.getPassword();

        boolean match = false;

        // If stored password is bcrypt hash
        if (storedPassword != null && storedPassword.startsWith("$2a$")) {
            match = passwordEncoder.matches(rawPassword, storedPassword);
        } else {
            // Legacy plain-text support
            match = rawPassword.equals(storedPassword);
            if (match) {
                // Upgrade to bcrypt immediately
                u.setPassword(passwordEncoder.encode(rawPassword));
                userRepository.save(u);
            }
        }

        if (!match) {
            return new ResponseEntity<>(new ApiResponse("Invalid email or password"), HttpStatus.UNAUTHORIZED);
        }

        u.setPassword(null); // never expose password
        return new ResponseEntity<>(u, HttpStatus.OK);
    }

    // ✅ Get user cart
    @GetMapping("/{id}/cart")
    public ResponseEntity<?> getCart(@PathVariable String id) {
        Optional<User> opt = userRepository.findById(id);

        if (opt.isEmpty()) {
            return new ResponseEntity<>(new ApiResponse("User not found"), HttpStatus.NOT_FOUND);
        }

        User u = opt.get();
        u.setPassword(null);
        return new ResponseEntity<>(u, HttpStatus.OK);
    }

    // ✅ Add to cart
    @PostMapping("/{id}/cart/add")
    public ResponseEntity<?> addToCart(@PathVariable String id, @RequestBody ProductRequest request) {
        Optional<User> opt = userRepository.findById(id);

        if (opt.isEmpty()) {
            return new ResponseEntity<>(new ApiResponse("User not found"), HttpStatus.NOT_FOUND);
        }

        User user = opt.get();
        if (!user.getCart().contains(request.productId)) {
            user.getCart().add(request.productId);
        }

        User updated = userRepository.save(user);
        updated.setPassword(null);

        return new ResponseEntity<>(updated, HttpStatus.OK);
    }

    // ✅ Remove from cart
    @PostMapping("/{id}/cart/remove")
    public ResponseEntity<?> removeFromCart(@PathVariable String id, @RequestBody ProductRequest request) {
        Optional<User> opt = userRepository.findById(id);

        if (opt.isEmpty()) {
            return new ResponseEntity<>(new ApiResponse("User not found"), HttpStatus.NOT_FOUND);
        }

        User user = opt.get();
        user.getCart().removeIf(p -> p.equals(request.productId));

        User updated = userRepository.save(user);
        updated.setPassword(null);

        return new ResponseEntity<>(updated, HttpStatus.OK);
    }
}
