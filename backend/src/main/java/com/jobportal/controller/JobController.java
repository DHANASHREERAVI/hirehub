package com.jobportal.controller;

import com.jobportal.dto.JobRequest;
import com.jobportal.dto.JobResponse;
import com.jobportal.service.JobService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/jobs")
@RequiredArgsConstructor
public class JobController {

    private final JobService jobService;

    
    @GetMapping
    public ResponseEntity<Page<JobResponse>> searchJobs(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String location,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String jobType,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        Pageable pageable = PageRequest.of(page, size);
        return ResponseEntity.ok(jobService.searchJobs(keyword, location, category, jobType, pageable));
    }

   
    @GetMapping("/{id}")
    public ResponseEntity<JobResponse> getJob(@PathVariable Long id) {
        return ResponseEntity.ok(jobService.getJobById(id));
    }

    
    @GetMapping("/my-jobs")
    public ResponseEntity<Page<JobResponse>> getMyJobs(
            Authentication authentication,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        Pageable pageable = PageRequest.of(page, size);
        return ResponseEntity.ok(jobService.getJobsByAdmin(authentication.getName(), pageable));
    }

   
    @PostMapping
    public ResponseEntity<JobResponse> createJob(Authentication authentication, @RequestBody JobRequest request) {
        return ResponseEntity.ok(jobService.createJob(authentication.getName(), request));
    }

    
    @PutMapping("/{id}")
    public ResponseEntity<JobResponse> updateJob(Authentication authentication, @PathVariable Long id,
                                                  @RequestBody JobRequest request) {
        return ResponseEntity.ok(jobService.updateJob(authentication.getName(), id, request));
    }

    
    @PutMapping("/{id}/close")
    public ResponseEntity<Void> closeJob(Authentication authentication, @PathVariable Long id) {
        jobService.closeJob(authentication.getName(), id);
        return ResponseEntity.noContent().build();
    }

    
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteJob(Authentication authentication, @PathVariable Long id) {
        jobService.deleteJob(authentication.getName(), id);
        return ResponseEntity.noContent().build();
    }
}
