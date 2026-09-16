package com.ecotrack.controller;

import com.ecotrack.entity.Complaint;
import com.ecotrack.repository.ComplaintRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import com.ecotrack.service.S3Service;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/complaints")

public class ComplaintController {

    @Autowired
    private ComplaintRepository complaintRepository;
    
    @Autowired
    private S3Service s3Service;

    private static final String UPLOAD_DIR = "uploads/";

    @GetMapping
    public List<Complaint> getAllComplaints(@RequestParam(required = false) String phone) {
        if (phone != null) {
            return complaintRepository.findByCitizenPhone(phone);
        }
        return complaintRepository.findAll();
    }

    @PostMapping
    public ResponseEntity<Complaint> createComplaint(
            @RequestParam("category") String category,
            @RequestParam("ward") String ward,
            @RequestParam("description") String description,
            @RequestParam("citizenName") String citizenName,
            @RequestParam("citizenPhone") String citizenPhone,
            @RequestParam(value = "latitude", required = false) Double latitude,
            @RequestParam(value = "longitude", required = false) Double longitude,
            @RequestParam(value = "photoBase64", required = false) String photoBase64,
            @RequestParam(value = "image", required = false) MultipartFile file) {

        Complaint complaint = new Complaint();
        complaint.setCategory(category);
        complaint.setWard(ward);
        complaint.setDescription(description);
        complaint.setCitizenName(citizenName);
        complaint.setCitizenPhone(citizenPhone);
        complaint.setLatitude(latitude);
        complaint.setLongitude(longitude);
        complaint.setStatus("Pending");
        complaint.setDate(LocalDate.now());

        String s3Url = null;
        try {
            if (photoBase64 != null && !photoBase64.isEmpty()) {
                s3Url = s3Service.uploadBase64Image(photoBase64);
            } else if (file != null && !file.isEmpty()) {
                s3Url = s3Service.uploadFile(file);
            }
        } catch (Exception e) {
            e.printStackTrace();
        }

        if (s3Url != null) {
            complaint.setImageUrl(s3Url);
        } else {
            // Fallback to local upload
            if (photoBase64 != null && !photoBase64.isEmpty()) {
                // Not saving base64 locally in this fallback, just ignore
            } else if (file != null && !file.isEmpty()) {
                try {
                    File dir = new File(UPLOAD_DIR);
                    if (!dir.exists()) dir.mkdirs();

                    String filename = System.currentTimeMillis() + "_" + file.getOriginalFilename();
                    Path path = Paths.get(UPLOAD_DIR + filename);
                    Files.write(path, file.getBytes());

                    // Store relative URL path for serving
                    complaint.setImageUrl("/uploads/" + filename);
                } catch (IOException e) {
                    e.printStackTrace();
                }
            }
        }

        Complaint saved = complaintRepository.save(complaint);
        return ResponseEntity.ok(saved);
    }
}
