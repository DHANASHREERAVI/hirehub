-- ============================================================
-- MIGRATION v2 — Adds the full candidate application-form fields
-- to an EXISTING job_portal database (run this once).
--
-- Safe to skip if you're setting up the database fresh from
-- job_portal_schema.sql, which already includes these columns.
-- ============================================================

USE job_portal;

ALTER TABLE applications
    ADD COLUMN full_name VARCHAR(150) AFTER status,
    ADD COLUMN dob DATE AFTER full_name,
    ADD COLUMN gender VARCHAR(20) AFTER dob,
    ADD COLUMN email VARCHAR(150) AFTER gender,
    ADD COLUMN phone VARCHAR(20) AFTER email,

    ADD COLUMN college_name VARCHAR(200) AFTER phone,
    ADD COLUMN degree VARCHAR(100) AFTER college_name,
    ADD COLUMN department VARCHAR(100) AFTER degree,
    ADD COLUMN current_year VARCHAR(50) AFTER department,
    ADD COLUMN passed_out_year INT AFTER current_year,
    ADD COLUMN cgpa VARCHAR(20) AFTER passed_out_year,

    ADD COLUMN technical_skills VARCHAR(500) AFTER cgpa,
    ADD COLUMN programming_languages VARCHAR(500) AFTER technical_skills,
    ADD COLUMN internship_experience TEXT AFTER programming_languages,
    ADD COLUMN project_details TEXT AFTER internship_experience,

    ADD COLUMN github_profile VARCHAR(255) AFTER project_details,
    ADD COLUMN linkedin_profile VARCHAR(255) AFTER github_profile,

    ADD COLUMN preferred_location VARCHAR(150) AFTER linkedin_profile,
    ADD COLUMN job_preference VARCHAR(20) AFTER preferred_location,
    ADD COLUMN availability_date DATE AFTER job_preference,
    ADD COLUMN expected_salary VARCHAR(50) AFTER availability_date;

-- Optional: seed the trending-domain job roles (skip if you already have jobs you want to keep)
INSERT INTO jobs (posted_by, title, description, requirements, location, job_type, category, experience_required, salary_min, salary_max, skills_required, application_deadline) VALUES
(1, 'Full Stack Developer', 'Build end-to-end web applications across frontend and backend, collaborating with designers and product teams.', 'Experience with a JS framework (React/Angular/Vue) and a backend stack (Node.js/Java/Python).', 'Hyderabad, India', 'FULL_TIME', 'Information Technology', '1-3 years', 600000, 1200000, 'React, Node.js, JavaScript, MongoDB, REST API', '2026-09-30'),
(1, 'Frontend Developer', 'Craft responsive, accessible user interfaces and translate design mockups into pixel-perfect components.', 'Solid grasp of HTML, CSS, JavaScript, and a modern frontend framework.', 'Remote', 'REMOTE', 'Information Technology', '0-2 years', 400000, 800000, 'HTML, CSS, JavaScript, React, Tailwind CSS', '2026-09-30'),
(1, 'Data Analyst', 'Analyze business data to uncover trends, build dashboards, and support data-driven decision making.', 'Proficiency in SQL and a BI tool; strong analytical and communication skills.', 'Pune, India', 'FULL_TIME', 'Analytics', '0-2 years', 450000, 800000, 'SQL, Excel, Power BI, Python, Statistics', '2026-09-30'),
(1, 'AI/ML Engineer', 'Design, train, and deploy machine learning models for real-world business problems.', 'Strong foundation in Python, ML frameworks, and statistics; deep learning exposure a plus.', 'Bangalore, India', 'FULL_TIME', 'Artificial Intelligence', '1-3 years', 800000, 1600000, 'Python, TensorFlow, PyTorch, Scikit-learn, NLP', '2026-09-30'),
(1, 'Cloud/DevOps Engineer', 'Manage cloud infrastructure, CI/CD pipelines, and ensure system reliability and scalability.', 'Hands-on experience with a cloud provider (AWS/Azure/GCP), Docker, and CI/CD tooling.', 'Chennai, India', 'FULL_TIME', 'Cloud & Infrastructure', '1-4 years', 700000, 1400000, 'AWS, Docker, Kubernetes, Jenkins, Terraform, Linux', '2026-09-30'),
(1, 'Data Annotation Specialist', 'Label and annotate datasets (text, image, audio) to support ML model training with high accuracy.', 'Strong attention to detail; prior annotation or QA experience is a plus, not mandatory.', 'Remote', 'INTERNSHIP', 'Artificial Intelligence', '0-1 years', 180000, 300000, 'Attention to Detail, Data Labeling, Basic Excel', '2026-09-30');
