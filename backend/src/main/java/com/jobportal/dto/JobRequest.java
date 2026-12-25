package com.jobportal.dto;

import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDate;

@Data
public class JobRequest {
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
}
