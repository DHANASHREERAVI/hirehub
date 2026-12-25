package com.jobportal.service;

import com.jobportal.dto.ApplicationRequest;
import com.jobportal.dto.ApplicationResponse;
import com.jobportal.entity.*;
import com.jobportal.repository.ApplicationRepository;
import com.jobportal.repository.JobRepository;
import com.jobportal.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ApplicationService {

    private final ApplicationRepository applicationRepository;
    private final JobRepository jobRepository;
    private final UserRepository userRepository;

    public ApplicationResponse apply(String applicantEmail, ApplicationRequest request) {
        User applicant = userRepository.findByEmail(applicantEmail)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        Job job = jobRepository.findById(request.getJobId())
                .orElseThrow(() -> new IllegalArgumentException("Job not found"));

        if (job.getStatus() == JobStatus.CLOSED) {
            throw new IllegalStateException("This job is no longer accepting applications");
        }

        if (applicationRepository.existsByJobIdAndApplicantId(job.getId(), applicant.getId())) {
            throw new IllegalStateException("You have already applied to this job");
        }

        Application application = Application.builder()
                .job(job)
                .applicant(applicant)
                .resumeUrl(request.getResumeUrl())
                .coverLetter(request.getCoverLetter())
                .status(ApplicationStatus.APPLIED)
                .fullName(request.getFullName())
                .dob(request.getDob())
                .gender(request.getGender())
                .email(request.getEmail())
                .phone(request.getPhone())
                .collegeName(request.getCollegeName())
                .degree(request.getDegree())
                .department(request.getDepartment())
                .currentYear(request.getCurrentYear())
                .passedOutYear(request.getPassedOutYear())
                .cgpa(request.getCgpa())
                .technicalSkills(request.getTechnicalSkills())
                .programmingLanguages(request.getProgrammingLanguages())
                .internshipExperience(request.getInternshipExperience())
                .projectDetails(request.getProjectDetails())
                .githubProfile(request.getGithubProfile())
                .linkedinProfile(request.getLinkedinProfile())
                .preferredLocation(request.getPreferredLocation())
                .jobPreference(request.getJobPreference())
                .availabilityDate(request.getAvailabilityDate())
                .expectedSalary(request.getExpectedSalary())
                .build();

        return toResponse(applicationRepository.save(application));
    }

    public List<ApplicationResponse> getApplicationsForJob(String adminEmail, Long jobId) {
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new IllegalArgumentException("Job not found"));

        if (!job.getPostedBy().getEmail().equals(adminEmail)) {
            throw new SecurityException("You can only view applicants for jobs you posted");
        }

        return applicationRepository.findByJobId(jobId).stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    public List<ApplicationResponse> getMyApplications(String applicantEmail) {
        User applicant = userRepository.findByEmail(applicantEmail)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        return applicationRepository.findByApplicantId(applicant.getId()).stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    public ApplicationResponse updateStatus(String adminEmail, Long applicationId, String status) {
        Application application = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new IllegalArgumentException("Application not found"));

        if (!application.getJob().getPostedBy().getEmail().equals(adminEmail)) {
            throw new SecurityException("You can only update applications for jobs you posted");
        }

        application.setStatus(ApplicationStatus.valueOf(status.toUpperCase()));
        return toResponse(applicationRepository.save(application));
    }

    private ApplicationResponse toResponse(Application application) {
        return ApplicationResponse.builder()
                .id(application.getId())
                .jobId(application.getJob().getId())
                .jobTitle(application.getJob().getTitle())
                .applicantId(application.getApplicant().getId())
                .applicantName(application.getApplicant().getName())
                .applicantEmail(application.getApplicant().getEmail())
                .resumeUrl(application.getResumeUrl())
                .coverLetter(application.getCoverLetter())
                .status(application.getStatus().name())
                .appliedDate(application.getAppliedDate())
                .fullName(application.getFullName())
                .dob(application.getDob())
                .gender(application.getGender())
                .email(application.getEmail())
                .phone(application.getPhone())
                .collegeName(application.getCollegeName())
                .degree(application.getDegree())
                .department(application.getDepartment())
                .currentYear(application.getCurrentYear())
                .passedOutYear(application.getPassedOutYear())
                .cgpa(application.getCgpa())
                .technicalSkills(application.getTechnicalSkills())
                .programmingLanguages(application.getProgrammingLanguages())
                .internshipExperience(application.getInternshipExperience())
                .projectDetails(application.getProjectDetails())
                .githubProfile(application.getGithubProfile())
                .linkedinProfile(application.getLinkedinProfile())
                .preferredLocation(application.getPreferredLocation())
                .jobPreference(application.getJobPreference())
                .availabilityDate(application.getAvailabilityDate())
                .expectedSalary(application.getExpectedSalary())
                .build();
    }
}
