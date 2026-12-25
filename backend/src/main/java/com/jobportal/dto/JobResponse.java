package com.jobportal.dto;

import lombok.Builder;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Builder
public class JobResponse {
    private Long id;
    private String title;
    private String description;
    private String requirements;
    private String responsibilities;
    private String location;
    private String jobType;
    private String category;
    private String experienceRequired;
    private BigDecimal salaryMin;
    private BigDecimal salaryMax;
    private Integer vacancies;
    private String skillsRequired;
    private LocalDate applicationDeadline;
    private String status;
    private LocalDateTime postedDate;
    private String companyName;
    private Long postedById;
}
