package com.jobportal.dto;

import lombok.Data;
import java.time.LocalDate;

@Data
public class ApplicationRequest {
    private Long jobId;
    private String resumeUrl;
    private String coverLetter;       

   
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
