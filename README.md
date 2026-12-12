# JobPilot AI — Phase 6 Backend Update

This repository contains the Phase 6 AI job-intelligence backend patch for the existing JobPilot AI React + Node.js + MySQL project.

## Files
- `apps/api/src/services/skill-extractor.js`: local resume/job skill and experience extraction.
- `apps/api/src/services/matching.js`: explainable job compatibility scoring.
- `apps/api/src/routes/matches.routes.js`: match recalculation, retrieval and per-job analysis endpoints.

## Apply the update
Pull this repository into your existing JobPilot project and retain your existing `apps/api/.env` file. Do not commit database passwords, API keys, uploaded resumes or other secrets.

The database must already include the JobPilot tables `users`, `candidate_profiles`, `candidate_skills`, `skills`, `resumes`, `jobs`, `job_sources` and `job_matches`.

## API
- `POST /api/matches/recalculate`
- `GET /api/matches`
- `GET /api/matches/:jobId`

Restart the backend from the project root with `npm run dev:api`.

## Scoring
The matching engine is deterministic and rule-based. Scores are explainable screening estimates, not hiring probabilities or guarantees of eligibility. JobPilot does not scrape restricted job portals or automatically submit applications.
