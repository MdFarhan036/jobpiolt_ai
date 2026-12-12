CREATE DATABASE IF NOT EXISTS jobpilot_ai CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE jobpilot_ai;

CREATE TABLE users (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 email VARCHAR(190) NOT NULL UNIQUE,
 password_hash VARCHAR(255) NOT NULL,
 full_name VARCHAR(190) NOT NULL,
 is_active BOOLEAN NOT NULL DEFAULT TRUE,
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE candidate_profiles (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 user_id BIGINT UNSIGNED NOT NULL UNIQUE,
 headline VARCHAR(255), summary TEXT,
 total_experience_months SMALLINT UNSIGNED DEFAULT 0,
 current_salary DECIMAL(12,2), expected_salary_min DECIMAL(12,2), expected_salary_max DECIMAL(12,2),
 currency CHAR(3) NOT NULL DEFAULT 'INR',
 preferred_locations JSON, preferred_work_modes JSON, preferred_roles JSON,
 notice_period_days SMALLINT UNSIGNED, profile_data JSON,
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
 FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Local single-user profile for the personal MVP; replace with real auth in the next milestone.
INSERT IGNORE INTO users (id, email, password_hash, full_name)
VALUES (1, 'local@jobpilot.ai', 'LOCAL_PROFILE_ONLY_NO_PASSWORD', 'My JobPilot Profile');

INSERT IGNORE INTO candidate_profiles (user_id, headline, currency, preferred_locations, preferred_work_modes, preferred_roles)
VALUES (1, 'Personal job seeker profile', 'INR', JSON_ARRAY(), JSON_ARRAY(), JSON_ARRAY());

CREATE TABLE resumes (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 user_id BIGINT UNSIGNED NOT NULL,
 original_filename VARCHAR(255) NOT NULL, storage_key VARCHAR(500) NOT NULL,
 mime_type VARCHAR(100) NOT NULL, file_size BIGINT UNSIGNED NOT NULL,
 extracted_text LONGTEXT, parsed_data JSON, is_primary BOOLEAN DEFAULT FALSE,
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 INDEX idx_resume_user (user_id),
 FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE skills (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 name VARCHAR(120) NOT NULL UNIQUE,
 normalized_name VARCHAR(120) NOT NULL UNIQUE
) ENGINE=InnoDB;

CREATE TABLE candidate_skills (
 user_id BIGINT UNSIGNED NOT NULL, skill_id BIGINT UNSIGNED NOT NULL,
 proficiency ENUM('beginner','intermediate','advanced','expert') DEFAULT 'intermediate',
 years_experience DECIMAL(4,1), PRIMARY KEY (user_id, skill_id),
 FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
 FOREIGN KEY (skill_id) REFERENCES skills(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE job_sources (
 id SMALLINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 code VARCHAR(40) NOT NULL UNIQUE, display_name VARCHAR(100) NOT NULL,
 integration_mode ENUM('manual','official_api','permitted_feed','user_assisted') NOT NULL DEFAULT 'manual',
 is_active BOOLEAN NOT NULL DEFAULT TRUE
) ENGINE=InnoDB;
INSERT IGNORE INTO job_sources (code, display_name, integration_mode) VALUES
('linkedin','LinkedIn','user_assisted'),('indeed','Indeed','user_assisted'),
('naukri','Naukri','user_assisted'),('apna','Apna','user_assisted'),
('company_site','Company Career Site','user_assisted'),('manual','Manual Entry','manual');

CREATE TABLE jobs (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 source_id SMALLINT UNSIGNED NOT NULL, external_id VARCHAR(190),
 title VARCHAR(255) NOT NULL, company VARCHAR(255) NOT NULL, location VARCHAR(255),
 job_url VARCHAR(2048) NOT NULL, description LONGTEXT, employment_type VARCHAR(80),
 work_mode ENUM('onsite','hybrid','remote','unknown') DEFAULT 'unknown',
 salary_min DECIMAL(12,2), salary_max DECIMAL(12,2), currency CHAR(3) DEFAULT 'INR',
 posted_at DATETIME, expires_at DATETIME,
 discovery_method ENUM('user_submitted','official_api','permitted_feed','manual') DEFAULT 'user_submitted',
 raw_metadata JSON, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
 UNIQUE KEY uq_job_source_url (source_id, job_url(500)),
 INDEX idx_job_created (created_at), INDEX idx_job_title_company (title, company),
 FOREIGN KEY (source_id) REFERENCES job_sources(id)
) ENGINE=InnoDB;

CREATE TABLE job_skills (
 job_id BIGINT UNSIGNED NOT NULL, skill_id BIGINT UNSIGNED NOT NULL,
 importance ENUM('required','preferred','mentioned') DEFAULT 'mentioned',
 PRIMARY KEY (job_id, skill_id),
 FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE,
 FOREIGN KEY (skill_id) REFERENCES skills(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE job_matches (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 user_id BIGINT UNSIGNED NOT NULL, job_id BIGINT UNSIGNED NOT NULL,
 match_score DECIMAL(5,2) NOT NULL, skill_score DECIMAL(5,2), experience_score DECIMAL(5,2),
 location_score DECIMAL(5,2), salary_score DECIMAL(5,2), strengths JSON, gaps JSON,
 explanation TEXT, model_version VARCHAR(100), created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 UNIQUE KEY uq_user_job_match (user_id, job_id),
 FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
 FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE applications (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 user_id BIGINT UNSIGNED NOT NULL, job_id BIGINT UNSIGNED NOT NULL,
 status ENUM('saved','draft','ready_for_review','approved','submitted','interview','rejected','withdrawn') NOT NULL DEFAULT 'saved',
 resume_id BIGINT UNSIGNED, cover_letter TEXT, approved_at DATETIME, submitted_at DATETIME,
 external_application_ref VARCHAR(190), notes TEXT,
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
 UNIQUE KEY uq_user_job_application (user_id, job_id),
 FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
 FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE,
 FOREIGN KEY (resume_id) REFERENCES resumes(id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE application_answers (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 application_id BIGINT UNSIGNED NOT NULL, field_key VARCHAR(190) NOT NULL,
 field_label VARCHAR(255), answer_text TEXT,
 answer_source ENUM('profile','ai_draft','user') NOT NULL DEFAULT 'user',
 user_verified BOOLEAN NOT NULL DEFAULT FALSE,
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
 UNIQUE KEY uq_application_field (application_id, field_key),
 FOREIGN KEY (application_id) REFERENCES applications(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE activity_logs (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 user_id BIGINT UNSIGNED, application_id BIGINT UNSIGNED,
 action VARCHAR(100) NOT NULL, details JSON, ip_address VARCHAR(45),
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 INDEX idx_activity_user_date (user_id, created_at),
 FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
 FOREIGN KEY (application_id) REFERENCES applications(id) ON DELETE SET NULL
) ENGINE=InnoDB;
