package com.kovaistories.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/orders")
@CrossOrigin(origins = {"http://localhost:5173", "https://kovaistories.com", "https://kovai-stories.onrender.com"})
public class ReturnExchangeController {

    @Autowired
    private JavaMailSender mailSender;

    // TODO: Add your service layer here
    // @Autowired
    // private ReturnExchangeService returnExchangeService;

    /**
     * Submit a return/exchange request
     * This endpoint receives the request from customer and sends email to admin
     */
    @PostMapping("/return-exchange")
    public ResponseEntity<?> submitReturnExchangeRequest(
            @RequestParam("orderId") String orderId,
            @RequestParam("requestType") String requestType,
            @RequestParam("items") String items,
            @RequestParam("reason") String reason,
            @RequestParam(value = "description", required = false) String description,
            @RequestParam(value = "images", required = false) List<MultipartFile> images
    ) {
        try {
            // TODO: Save return/exchange request to database
            // ReturnExchangeRequest request = returnExchangeService.createRequest(orderId, requestType, items, reason, description, images);

            // ✅ Send email notification to admin
            sendAdminNotification(orderId, requestType, reason);

            return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Return/Exchange request submitted successfully"
            ));
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().body(Map.of(
                "success", false,
                "message", "Failed to submit request: " + e.getMessage()
            ));
        }
    }

    /**
     * Get all return/exchange requests (Admin only)
     */
    @GetMapping("/admin/return-exchange")
    public ResponseEntity<?> getAllReturnExchangeRequests() {
        try {
            // TODO: Fetch all return/exchange requests from database
            // List<ReturnExchangeRequest> requests = returnExchangeService.getAllRequests();
            
            // For now, return empty list
            return ResponseEntity.ok(List.of());
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(
                "success", false,
                "message", "Failed to fetch requests: " + e.getMessage()
            ));
        }
    }

    /**
     * Update return/exchange request status (Admin only)
     */
    @PutMapping("/admin/return-exchange/{requestId}/status")
    public ResponseEntity<?> updateRequestStatus(
            @PathVariable String requestId,
            @RequestBody Map<String, String> payload
    ) {
        try {
            String status = payload.get("status");
            String adminNotes = payload.get("adminNotes");

            // TODO: Update request status in database
            // returnExchangeService.updateStatus(requestId, status, adminNotes);

            return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Request status updated successfully"
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(
                "success", false,
                "message", "Failed to update status: " + e.getMessage()
            ));
        }
    }

    /**
     * Send email notification to admin about new return/exchange request
     */
    private void sendAdminNotification(String orderId, String requestType, String reason) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo("kovaistories@gmail.com"); // Admin email
            message.setSubject("🔄 New " + requestType.toUpperCase() + " Request - Order #" + orderId);
            message.setText(
                "A new " + requestType + " request has been submitted.\n\n" +
                "Order ID: #" + orderId + "\n" +
                "Request Type: " + requestType.toUpperCase() + "\n" +
                "Reason: " + reason + "\n\n" +
                "Please review this request in the admin panel:\n" +
                "https://kovaistorie-admin.web.app/admin/return-exchange\n\n" +
                "Thank you,\n" +
                "Kovai Stories System"
            );

            mailSender.send(message);
            System.out.println("✅ Email notification sent to admin for order #" + orderId);
        } catch (Exception e) {
            System.err.println("❌ Failed to send email notification: " + e.getMessage());
            e.printStackTrace();
        }
    }
}
