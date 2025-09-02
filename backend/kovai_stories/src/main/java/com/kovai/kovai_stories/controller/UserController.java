package com.kovai.kovai_stories.controller;

import com.kovai.kovai_stories.model.User;
import com.kovai.kovai_stories.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.Optional;

@RestController
@RequestMapping("/api/users")
@CrossOrigin(origins = "*")
public class UserController {

    @Autowired
    private UserRepository userRepository;

    // DTO for requests
    public static class ProductRequest {
        public String productId;
    }

    @PostMapping("/create")
    public User createUser(@RequestBody User user) {
        return userRepository.save(user);
    }

    @PostMapping("/{id}/cart/add")
    public User addToCart(@PathVariable String id, @RequestBody ProductRequest request) {
        return userRepository.findById(id).map(user -> {
            if (!user.getCart().contains(request.productId)) {
                user.getCart().add(request.productId);
            }
            return userRepository.save(user);
        }).orElseThrow(() -> new RuntimeException("User not found"));
    }


    @GetMapping("/{id}/cart")
    public User getCart(@PathVariable String id) {
        return userRepository.findById(id).orElseThrow(() -> new RuntimeException("User not found"));
    }

    @PostMapping("/{id}/cart/remove")
    public User removeFromCart(@PathVariable String id, @RequestBody ProductRequest request) {
        return userRepository.findById(id).map(user -> {
            // removes ALL matching productIds from cart
            user.getCart().removeIf(p -> p.equals(request.productId));
            return userRepository.save(user);
        }).orElseThrow(() -> new RuntimeException("User not found"));
    }



}
