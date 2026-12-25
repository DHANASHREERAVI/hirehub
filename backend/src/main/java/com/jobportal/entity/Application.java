package com.jobportal.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "applications",
       uniqueConstraints = @UniqueConstraint(columnNames = {"job_id", "applicant_id"}))
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Application {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "job_id", nullable = false)
    private Job job;

    @ManyToOne
    @JoinColumn(name = "applicant_id", nullable = false)
    private User applicant;

    private String resumeUrl;

    
    @Column(columnDefinition = "TEXT")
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

    @Column(length = 500)
    private String technicalSkills;

    @Column(length = 500)
    private String programmingLanguages;

    @Column(columnDefinition = "TEXT")
    private String internshipExperience;

    @Column(columnDefinition = "TEXT")
    private String projectDetails;

    private String githubProfile;
    private String linkedinProfile;

    private String preferredLocation;
    private String jobPreference;    
    private LocalDate availabilityDate;
    private String expectedSalary;    

    @Enumerated(EnumType.STRING)
    @Builder.Default
    private ApplicationStatus status = ApplicationStatus.APPLIED;

    @Column(updatable = false)
    private LocalDateTime appliedDate;

    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        appliedDate = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
