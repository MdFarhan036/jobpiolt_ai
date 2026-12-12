# JobPilot AI — Personal Job Application Assistant

React + Vite frontend, Node.js + Express API, and MySQL database for a personal job-search and application workflow.

## Included
- Responsive React dashboard and job discovery interface
- Manual job listing import and job library for LinkedIn, Indeed, Naukri, Apna and company career pages
- Candidate profile and PDF resume upload/extraction
- Explainable local CV-to-job matching engine with skill extraction
- Application drafts, review/approval workflow and application tracking
- MySQL schema and migrations

## Requirements
- Node.js 20 or newer
- MySQL 8 recommended

## Setup
1. Create the database by running `database/schema.sql` in MySQL Workbench.
2. Copy `apps/api/.env.example` to `apps/api/.env` and set your local MySQL credentials. Never commit `.env`.
3. From the project root run `npm install`.
4. Start the API with `npm run dev:api`.
5. In a second terminal start React with `npm run dev:web`.
6. Open `http://localhost:5173`.

## Environment
See `apps/api/.env.example`. The API defaults to port 8000 and the Vite app to port 5173.

## Matching API
- `POST /api/matches/recalculate` — calculate compatibility for saved jobs
- `GET /api/matches` — list saved-job matches
- `GET /api/matches/:jobId` — analyze one saved job

The matching score is deterministic and explainable; it is not a hiring probability or guarantee of eligibility.

## Platform integration and safety
Listings are imported by the user or opened through platform search links. Platform access must follow each site's terms and permitted APIs. This project does not scrape restricted portals, bypass CAPTCHAs, or automatically submit applications. Application review and approval remain user-controlled.

## Current scope
This is a personal MVP. Authentication and multi-user account support are not production-complete. Keep the local `.env`, uploaded CVs and secrets out of Git.
