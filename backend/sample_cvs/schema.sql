-- LUMA Database Schema Backup (PostgreSQL / Supabase)
-- Generated automatically from backend/app/models.py (Feature Freeze)

CREATE TABLE jobs (
	id SERIAL NOT NULL, 
	title VARCHAR(200) NOT NULL, 
	description TEXT, 
	criteria_text TEXT NOT NULL, 
	interview_duration_minutes INTEGER, 
	created_at TIMESTAMP WITHOUT TIME ZONE, 
	PRIMARY KEY (id)
);

CREATE TABLE candidates (
	id SERIAL NOT NULL, 
	job_id INTEGER NOT NULL, 
	name VARCHAR(200) NOT NULL, 
	email VARCHAR(200), 
	filename VARCHAR(255) NOT NULL, 
	raw_text TEXT, 
	github_url VARCHAR(500), 
	linkedin_url VARCHAR(500), 
	status VARCHAR(50), 
	created_at TIMESTAMP WITHOUT TIME ZONE, 
	PRIMARY KEY (id), 
	FOREIGN KEY(job_id) REFERENCES jobs (id)
);

CREATE TABLE audit_logs (
	id SERIAL NOT NULL, 
	job_id INTEGER, 
	candidate_id INTEGER, 
	action VARCHAR(100) NOT NULL, 
	details TEXT, 
	created_at TIMESTAMP WITHOUT TIME ZONE, 
	PRIMARY KEY (id), 
	FOREIGN KEY(job_id) REFERENCES jobs (id), 
	FOREIGN KEY(candidate_id) REFERENCES candidates (id)
);

CREATE TABLE evaluations (
	id SERIAL NOT NULL, 
	candidate_id INTEGER NOT NULL, 
	job_id INTEGER NOT NULL, 
	total_score FLOAT, 
	skill_score FLOAT, 
	experience_score FLOAT, 
	portfolio_score FLOAT, 
	summary TEXT, 
	pros TEXT, 
	cons TEXT, 
	github_verified BOOLEAN, 
	linkedin_verified BOOLEAN, 
	reasoning_trace TEXT, 
	rank INTEGER, 
	created_at TIMESTAMP WITHOUT TIME ZONE, 
	PRIMARY KEY (id), 
	UNIQUE (candidate_id), 
	FOREIGN KEY(candidate_id) REFERENCES candidates (id), 
	FOREIGN KEY(job_id) REFERENCES jobs (id)
);

CREATE TABLE interviews (
	id SERIAL NOT NULL, 
	candidate_id INTEGER NOT NULL, 
	job_id INTEGER NOT NULL, 
	scheduled_at TIMESTAMP WITHOUT TIME ZONE NOT NULL, 
	meet_link VARCHAR(500), 
	status VARCHAR(50), 
	created_at TIMESTAMP WITHOUT TIME ZONE, 
	PRIMARY KEY (id), 
	UNIQUE (candidate_id), 
	FOREIGN KEY(candidate_id) REFERENCES candidates (id), 
	FOREIGN KEY(job_id) REFERENCES jobs (id)
);
