USE jobpilot_ai;

-- Local single-user profile for the personal MVP.
-- Authentication will replace this placeholder profile in the next milestone.
INSERT IGNORE INTO users (id, email, password_hash, full_name)
VALUES (1, 'local@jobpilot.ai', 'LOCAL_PROFILE_ONLY_NO_PASSWORD', 'My JobPilot Profile');

INSERT IGNORE INTO candidate_profiles (user_id, headline, currency, preferred_locations, preferred_work_modes, preferred_roles)
VALUES (1, 'Personal job seeker profile', 'INR', JSON_ARRAY(), JSON_ARRAY(), JSON_ARRAY());
