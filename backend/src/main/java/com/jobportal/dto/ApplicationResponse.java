package com.jobportal.dto;

import lombok.Builder;
import lombok.Data;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Builder
public class ApplicationResponse {
    private Long id;
    private Long jobId;
    private String jobTitle;
    private Long applicantId;
    private String applicantName;
    private String applicantEmail;
    private String resumeUrl;
    private String coverLetter;
    private String status;
    private LocalDateTime appliedDate;

   
    private String fullName;
    private LocalDate dob;
    private String gender;
    private String email;
    private String phone;

    private String collegeName;
    private String degree;
    private String department;
    private String currentYear;
    private Integer passedOutYear;
    private String cgpa;

    private String technicalSkills;
    private String programmingLanguages;
    private String internshipExperience;
    private String projectDetails;

    private String githubProfile;
    private String linkedinProfile;

    private String preferredLocation;
    private String jobPreference;
    private LocalDate availabilityDate;
    private String expectedSalary;
}
