package com.kovai.kovai_stories.controller;

import com.kovai.kovai_stories.model.Admin;
import com.kovai.kovai_stories.repository.AdminRepository;
import com.kovai.kovai_stories.util.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    @Autowired
    private AdminRepository adminRepository;


    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Admin loginRequest) {
        Optional<Admin> opt = adminRepository.findByEmail(loginRequest.getEmail());
        if (opt.isEmpty())
            return ResponseEntity.status(401).body(Map.of("message", "Invalid credentials"));
        Admin admin = opt.get();
        // Use passwordEncoder.matches for bcrypt hash
        if (!loginRequest.getPassword().equals(admin.getPassword()))
            return ResponseEntity.status(401).body(Map.of("message", "Invalid credentials"));
        admin.setPassword(null);
        String token = JwtUtil.generateToken(admin);
        return ResponseEntity.ok(Map.of("admin", admin, "token", token));
    }
}