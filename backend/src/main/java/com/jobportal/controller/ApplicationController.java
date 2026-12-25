package com.jobportal.controller;

import com.jobportal.dto.ApplicationRequest;
import com.jobportal.dto.ApplicationResponse;
import com.jobportal.service.ApplicationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/applications")
@RequiredArgsConstructor
public class ApplicationController {

    private final ApplicationService applicationService;

    
    @PostMapping
    public ResponseEntity<ApplicationResponse> apply(Authentication authentication,
                                                       @RequestBody ApplicationRequest request) {
        return ResponseEntity.ok(applicationService.apply(authentication.getName(), request));
    }

    
    @GetMapping("/my-applications")
    public ResponseEntity<List<ApplicationResponse>> myApplications(Authentication authentication) {
        return ResponseEntity.ok(applicationService.getMyApplications(authentication.getName()));
    }

    @GetMapping("/job/{jobId}")
    public ResponseEntity<List<ApplicationResponse>> getApplicationsForJob(Authentication authentication,
                                                                            @PathVariable Long jobId) {
        return ResponseEntity.ok(applicationService.getApplicationsForJob(authentication.getName(), jobId));
    }

    
    @PutMapping("/{id}/status")
    public ResponseEntity<ApplicationResponse> updateStatus(Authentication authentication,
                                                              @PathVariable Long id,
                                                              @RequestBody Map<String, String> body) {
        return ResponseEntity.ok(applicationService.updateStatus(authentication.getName(), id, body.get("status")));
    }
}
