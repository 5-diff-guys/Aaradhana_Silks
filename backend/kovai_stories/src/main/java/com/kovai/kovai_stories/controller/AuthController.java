package com.kovai.kovai_stories.controller;

import com.kovai.kovai_stories.model.Admin;
import com.kovai.kovai_stories.repository.AdminRepository;
import com.kovai.kovai_stories.util.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = {
        "http://localhost:3000",
        "http://localhost:5173",
        "https://kovaistories.vercel.app",
        "https://kovaistories.com",
        "https://kovai-stories.vercel.app"
})
public class AuthController {

    @Autowired
    private AdminRepository adminRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @PostMapping("/admin/login")
    public ResponseEntity<?> adminLogin(@RequestBody Map<String, String> loginRequest) {
        try {
            String email = loginRequest.get("email");
            String password = loginRequest.get("password");

            Admin admin = adminRepository.findByEmail(email);

            if (admin != null && admin.getPassword().equals(password)) {
                String token = JwtUtil.generateToken(admin);

                return ResponseEntity.ok(Map.of(
                        "token", token,
                        "admin", Map.of(
                                "id", admin.getId(),
                                "email", admin.getEmail(),
                                "name", admin.getName() != null ? admin.getName() : "Admin"),
                        "message", "Login successful"));
            } else {
                return ResponseEntity.status(401)
                        .body(Map.of("message", "Invalid email or password"));
            }
        } catch (Exception e) {
            System.err.println("Admin login error: " + e.getMessage());
            return ResponseEntity.status(500)
                    .body(Map.of("message", "Login failed: " + e.getMessage()));
        }
    }

    @PostMapping("/create-test-admin")
    public ResponseEntity<?> createTestAdmin() {
        Admin admin = new Admin();
        admin.setEmail("admin@test.com");
        admin.setPassword(passwordEncoder.encode("admin123"));
        admin.setName("Test Admin");

        adminRepository.save(admin);

        return ResponseEntity.ok(Map.of("message", "Test admin created"));
    }
}
