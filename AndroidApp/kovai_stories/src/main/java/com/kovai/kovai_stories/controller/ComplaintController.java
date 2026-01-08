package com.kovai.kovai_stories.controller;

import com.kovai.kovai_stories.model.Complaint;
import com.kovai.kovai_stories.repository.ComplaintRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.List;

@RestController
@RequestMapping("/api/complaints")
@CrossOrigin(origins = {
        "http://localhost:3000",
        "http://localhost:5173",
        "https://kovaistories.vercel.app",
        "https://kovaistories.com"
})
public class ComplaintController {
    @Autowired
    private ComplaintRepository complaintRepository;

    @PostMapping
    public Complaint createComplaint(@RequestBody Complaint complaint) {
        complaint.setCreatedAt(Instant.now().toString());
        return complaintRepository.save(complaint);
    }

    @GetMapping
    public List<Complaint> getAllComplaints() {
        return complaintRepository.findAll();
    }
}
