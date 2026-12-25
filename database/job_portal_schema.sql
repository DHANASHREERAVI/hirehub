-- ============================================
-- JOB PORTAL DATABASE SCHEMA (MySQL)
-- ============================================

CREATE DATABASE IF NOT EXISTS job_portal;
USE job_portal;

-- ============================================
-- 1. USERS TABLE (Admin + Applicants)
-- ============================================
CREATE TABLE users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,          -- store BCrypt hash
    role ENUM('ADMIN', 'APPLICANT') NOT NULL DEFAULT 'APPLICANT',
    phone VARCHAR(20),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ============================================
-- 2. COMPANY PROFILE (linked to Admin users)
-- ============================================
CREATE TABLE company_profiles (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    company_name VARCHAR(150) NOT NULL,
    logo_url VARCHAR(255),
    website VARCHAR(255),
    description TEXT,
    location VARCHAR(150),
    industry VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ============================================
-- 3. APPLICANT PROFILE (linked to Applicant users)
-- ============================================
CREATE TABLE applicant_profiles (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    resume_url VARCHAR(255),
    skills VARCHAR(500),                     -- comma-separated or move to a skills table later
    experience_years DECIMAL(3,1) DEFAULT 0,
    education VARCHAR(255),
    current_location VARCHAR(150),
    headline VARCHAR(255),                   -- e.g. "Java Backend Developer"
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ============================================
-- 4. JOBS TABLE
-- ============================================
CREATE TABLE jobs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    posted_by BIGINT NOT NULL,               -- FK to users.id (admin)
    title VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    requirements TEXT,
    responsibilities TEXT,
    location VARCHAR(150) NOT NULL,
    job_type ENUM('FULL_TIME', 'PART_TIME', 'INTERNSHIP', 'CONTRACT', 'REMOTE') NOT NULL,
    category VARCHAR(100),                   -- e.g. IT, Marketing, Finance
    experience_required VARCHAR(50),         -- e.g. "2-4 years"
    salary_min DECIMAL(10,2),
    salary_max DECIMAL(10,2),
    vacancies INT DEFAULT 1,
    skills_required VARCHAR(500),
    application_deadline DATE,
    status ENUM('OPEN', 'CLOSED') DEFAULT 'OPEN',
    posted_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (posted_by) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_title (title),
    INDEX idx_location (location),
    INDEX idx_category (category),
    INDEX idx_status (status)
);

-- ============================================
-- 5. APPLICATIONS TABLE
-- ============================================
CREATE TABLE applications (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    job_id BIGINT NOT NULL,
    applicant_id BIGINT NOT NULL,
    resume_url VARCHAR(255),
    cover_letter TEXT,                       -- "Why are you interested in this role?"
    status ENUM('APPLIED', 'SHORTLISTED', 'REJECTED', 'SELECTED') DEFAULT 'APPLIED',
    applied_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    -- ---- Candidate details (role-specific application form) ----
    full_name VARCHAR(150),
    dob DATE,
    gender VARCHAR(20),
    email VARCHAR(150),
    phone VARCHAR(20),

    college_name VARCHAR(200),
    degree VARCHAR(100),
    department VARCHAR(100),
    current_year VARCHAR(50),
    passed_out_year INT,
    cgpa VARCHAR(20),

    technical_skills VARCHAR(500),
    programming_languages VARCHAR(500),
    internship_experience TEXT,
    project_details TEXT,

    github_profile VARCHAR(255),
    linkedin_profile VARCHAR(255),

    preferred_location VARCHAR(150),
    job_preference VARCHAR(20),              -- INTERNSHIP or FULL_TIME
    availability_date DATE,
    expected_salary VARCHAR(50),

    FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE,
    FOREIGN KEY (applicant_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY unique_application (job_id, applicant_id)   -- prevents duplicate applications
);

-- ============================================
-- 6. SAVED / BOOKMARKED JOBS (optional but common feature)
-- ============================================
CREATE TABLE saved_jobs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    job_id BIGINT NOT NULL,
    saved_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE,
    UNIQUE KEY unique_saved (user_id, job_id)
);

-- ============================================
-- SAMPLE SEED DATA (optional, for testing)
-- ============================================
INSERT INTO users (name, email, password, role) VALUES
('Admin One', 'admin@jobportal.com', '$2a$10$replaceWithBCryptHash', 'ADMIN'),
('John Applicant', 'john@example.com', '$2a$10$replaceWithBCryptHash', 'APPLICANT');

INSERT INTO company_profiles (user_id, company_name, description, location, industry) VALUES
(1, 'TechCorp Solutions', 'A leading software company.', 'Bangalore, India', 'Information Technology');

INSERT INTO jobs (posted_by, title, description, requirements, location, job_type, category, experience_required, salary_min, salary_max, skills_required, application_deadline) VALUES
(1, 'Java Backend Developer', 'Develop and maintain REST APIs using Spring Boot, design database schemas, and optimize application performance.', 'Strong knowledge of Java, Spring Boot, MySQL, and REST API design.', 'Bangalore, India', 'FULL_TIME', 'Information Technology', '0-2 years', 500000, 900000, 'Java, Spring Boot, MySQL, REST API, Hibernate', '2026-09-30'),
(1, 'Full Stack Developer', 'Build end-to-end web applications across frontend and backend, collaborating with designers and product teams.', 'Experience with a JS framework (React/Angular/Vue) and a backend stack (Node.js/Java/Python).', 'Hyderabad, India', 'FULL_TIME', 'Information Technology', '1-3 years', 600000, 1200000, 'React, Node.js, JavaScript, MongoDB, REST API', '2026-09-30'),
(1, 'Frontend Developer', 'Craft responsive, accessible user interfaces and translate design mockups into pixel-perfect components.', 'Solid grasp of HTML, CSS, JavaScript, and a modern frontend framework.', 'Remote', 'REMOTE', 'Information Technology', '0-2 years', 400000, 800000, 'HTML, CSS, JavaScript, React, Tailwind CSS', '2026-09-30'),
(1, 'Data Analyst', 'Analyze business data to uncover trends, build dashboards, and support data-driven decision making.', 'Proficiency in SQL and a BI tool; strong analytical and communication skills.', 'Pune, India', 'FULL_TIME', 'Analytics', '0-2 years', 450000, 800000, 'SQL, Excel, Power BI, Python, Statistics', '2026-09-30'),
(1, 'AI/ML Engineer', 'Design, train, and deploy machine learning models for real-world business problems.', 'Strong foundation in Python, ML frameworks, and statistics; deep learning exposure a plus.', 'Bangalore, India', 'FULL_TIME', 'Artificial Intelligence', '1-3 years', 800000, 1600000, 'Python, TensorFlow, PyTorch, Scikit-learn, NLP', '2026-09-30'),
(1, 'Cloud/DevOps Engineer', 'Manage cloud infrastructure, CI/CD pipelines, and ensure system reliability and scalability.', 'Hands-on experience with a cloud provider (AWS/Azure/GCP), Docker, and CI/CD tooling.', 'Chennai, India', 'FULL_TIME', 'Cloud & Infrastructure', '1-4 years', 700000, 1400000, 'AWS, Docker, Kubernetes, Jenkins, Terraform, Linux', '2026-09-30'),
(1, 'Data Annotation Specialist', 'Label and annotate datasets (text, image, audio) to support ML model training with high accuracy.', 'Strong attention to detail; prior annotation or QA experience is a plus, not mandatory.', 'Remote', 'INTERNSHIP', 'Artificial Intelligence', '0-1 years', 180000, 300000, 'Attention to Detail, Data Labeling, Basic Excel', '2026-09-30');
