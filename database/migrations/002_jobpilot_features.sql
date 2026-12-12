USE jobpilot_ai;
-- Ensure the local single-user workspace exists.
INSERT IGNORE INTO users (id,email,password_hash,full_name) VALUES (1,'local@jobpilot.ai','LOCAL_PROFILE_ONLY_NO_PASSWORD','My JobPilot Profile');
INSERT IGNORE INTO candidate_profiles (user_id,headline,currency,preferred_locations,preferred_work_modes,preferred_roles) VALUES (1,'Personal job seeker profile','INR',JSON_ARRAY(),JSON_ARRAY(),JSON_ARRAY());
INSERT IGNORE INTO job_sources (code,display_name,integration_mode) VALUES
('linkedin','LinkedIn','user_assisted'),('indeed','Indeed','user_assisted'),('naukri','Naukri','user_assisted'),('apna','Apna','user_assisted'),('company_site','Company Career Site','user_assisted'),('manual','Manual Entry','manual');
