package com.jobportal.service;

import com.jobportal.dto.JobRequest;
import com.jobportal.dto.JobResponse;
import com.jobportal.entity.*;
import com.jobportal.repository.JobRepository;
import com.jobportal.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class JobService {

    private final JobRepository jobRepository;
    private final UserRepository userRepository;

    public JobResponse createJob(String adminEmail, JobRequest request) {
        User admin = userRepository.findByEmail(adminEmail)
                .orElseThrow(() -> new IllegalArgumentException("Admin not found"));

        Job job = Job.builder()
                .postedBy(admin)
                .title(request.getTitle())
                .description(request.getDescription())
                .requirements(request.getRequirements())
                .responsibilities(request.getResponsibilities())
                .location(request.getLocation())
                .jobType(JobType.valueOf(request.getJobType().toUpperCase()))
                .category(request.getCategory())
                .experienceRequired(request.getExperienceRequired())
                .salaryMin(request.getSalaryMin())
                .salaryMax(request.getSalaryMax())
                .vacancies(request.getVacancies() != null ? request.getVacancies() : 1)
                .skillsRequired(request.getSkillsRequired())
                .applicationDeadline(request.getApplicationDeadline())
                .status(JobStatus.OPEN)
                .build();

        return toResponse(jobRepository.save(job));
    }

    public JobResponse updateJob(String adminEmail, Long jobId, JobRequest request) {
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new IllegalArgumentException("Job not found"));

        if (!job.getPostedBy().getEmail().equals(adminEmail)) {
            throw new SecurityException("You can only edit jobs you posted");
        }

        job.setTitle(request.getTitle());
        job.setDescription(request.getDescription());
        job.setRequirements(request.getRequirements());
        job.setResponsibilities(request.getResponsibilities());
        job.setLocation(request.getLocation());
        job.setJobType(JobType.valueOf(request.getJobType().toUpperCase()));
        job.setCategory(request.getCategory());
        job.setExperienceRequired(request.getExperienceRequired());
        job.setSalaryMin(request.getSalaryMin());
        job.setSalaryMax(request.getSalaryMax());
        if (request.getVacancies() != null) job.setVacancies(request.getVacancies());
        job.setSkillsRequired(request.getSkillsRequired());
        job.setApplicationDeadline(request.getApplicationDeadline());

        return toResponse(jobRepository.save(job));
    }

    public void closeJob(String adminEmail, Long jobId) {
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new IllegalArgumentException("Job not found"));

        if (!job.getPostedBy().getEmail().equals(adminEmail)) {
            throw new SecurityException("You can only close jobs you posted");
        }

        job.setStatus(JobStatus.CLOSED);
        jobRepository.save(job);
    }

    public void deleteJob(String adminEmail, Long jobId) {
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new IllegalArgumentException("Job not found"));

        if (!job.getPostedBy().getEmail().equals(adminEmail)) {
            throw new SecurityException("You can only delete jobs you posted");
        }

        jobRepository.delete(job);
    }

    public JobResponse getJobById(Long jobId) {
        return toResponse(jobRepository.findById(jobId)
                .orElseThrow(() -> new IllegalArgumentException("Job not found")));
    }

    public Page<JobResponse> searchJobs(String keyword, String location, String category,
                                         String jobType, Pageable pageable) {
        JobType type = null;
        if (jobType != null && !jobType.isBlank()) {
            type = JobType.valueOf(jobType.toUpperCase());
        }

        return jobRepository.searchJobs(
                blankToNull(keyword), blankToNull(location), blankToNull(category), type, pageable
        ).map(this::toResponse);
    }

    public Page<JobResponse> getJobsByAdmin(String adminEmail, Pageable pageable) {
        User admin = userRepository.findByEmail(adminEmail)
                .orElseThrow(() -> new IllegalArgumentException("Admin not found"));
        return jobRepository.findByPostedById(admin.getId(), pageable).map(this::toResponse);
    }

    private String blankToNull(String s) {
        return (s == null || s.isBlank()) ? null : s;
    }

    private JobResponse toResponse(Job job) {
        return JobResponse.builder()
                .id(job.getId())
                .title(job.getTitle())
                .description(job.getDescription())
                .requirements(job.getRequirements())
                .responsibilities(job.getResponsibilities())
                .location(job.getLocation())
                .jobType(job.getJobType().name())
                .category(job.getCategory())
                .experienceRequired(job.getExperienceRequired())
                .salaryMin(job.getSalaryMin())
                .salaryMax(job.getSalaryMax())
                .vacancies(job.getVacancies())
                .skillsRequired(job.getSkillsRequired())
                .applicationDeadline(job.getApplicationDeadline())
                .status(job.getStatus().name())
                .postedDate(job.getPostedDate())
                .companyName(job.getPostedBy().getName())
                .postedById(job.getPostedBy().getId())
                .build();
    }
}
