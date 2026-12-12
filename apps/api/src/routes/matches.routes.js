import { Router } from 'express';
import { pool } from '../config/db.js';
import { scoreJob } from '../services/matching.js';

const router = Router();
const USER_ID = 1; // Personal local MVP. Replace with authenticated user ID when auth is added.

function parseJson(value, fallback = []) {
  if (Array.isArray(value) || (value && typeof value === 'object')) return value;
  if (typeof value !== 'string' || !value.trim()) return fallback;
  try { return JSON.parse(value); } catch { return fallback; }
}

async function getCandidateContext() {
  const [[profile]] = await pool.execute(
    `SELECT u.full_name fullName, cp.headline, cp.summary,
            cp.total_experience_months totalExperienceMonths,
            cp.expected_salary_min expectedSalaryMin,
            cp.expected_salary_max expectedSalaryMax,
            cp.preferred_locations preferredLocations,
            cp.preferred_work_modes preferredWorkModes,
            cp.preferred_roles preferredRoles
       FROM users u
       JOIN candidate_profiles cp ON cp.user_id = u.id
      WHERE u.id = ?`, [USER_ID]
  );
  if (!profile) return null;

  profile.preferredLocations = parseJson(profile.preferredLocations);
  profile.preferredWorkModes = parseJson(profile.preferredWorkModes);
  profile.preferredRoles = parseJson(profile.preferredRoles);

  const [skills] = await pool.execute(
    `SELECT s.name FROM candidate_skills cs
       JOIN skills s ON s.id = cs.skill_id
      WHERE cs.user_id = ?`, [USER_ID]
  );
  profile.skills = skills.map(row => row.name);

  const [[resume]] = await pool.execute(
    `SELECT extracted_text extractedText FROM resumes
      WHERE user_id = ? AND is_primary = 1
      ORDER BY created_at DESC LIMIT 1`, [USER_ID]
  );

  return { profile, resumeText: resume?.extractedText || '' };
}

router.post('/recalculate', async (req, res, next) => {
  try {
    const context = await getCandidateContext();
    if (!context) {
      return res.status(400).json({ success: false, message: 'Complete your candidate profile before calculating matches.' });
    }
    if (!context.resumeText.trim() && !context.profile.skills.length) {
      return res.status(400).json({ success: false, message: 'Add skills to your profile or upload a text-based PDF resume before matching.' });
    }

    const [jobs] = await pool.query(
      `SELECT id, title, company, location, description, work_mode workMode,
              salary_min salaryMin, salary_max salaryMax
         FROM jobs ORDER BY created_at DESC`
    );

    let count = 0;
    for (const job of jobs) {
      const result = scoreJob(job, context.profile, context.resumeText);
      await pool.execute(
        `INSERT INTO job_matches
          (user_id, job_id, match_score, skill_score, experience_score,
           location_score, salary_score, strengths, gaps, explanation, model_version)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'local-rules-v2')
         ON DUPLICATE KEY UPDATE
           match_score = VALUES(match_score), skill_score = VALUES(skill_score),
           experience_score = VALUES(experience_score), location_score = VALUES(location_score),
           salary_score = VALUES(salary_score), strengths = VALUES(strengths),
           gaps = VALUES(gaps), explanation = VALUES(explanation),
           model_version = VALUES(model_version), created_at = CURRENT_TIMESTAMP`,
        [USER_ID, job.id, result.matchScore, result.skillScore, result.experienceScore,
          result.locationScore, result.salaryScore, JSON.stringify(result.strengths),
          JSON.stringify(result.gaps), result.explanation]
      );
      count += 1;
    }

    res.json({
      success: true,
      message: `Calculated compatibility for ${count} saved job(s).`,
      count,
      engine: 'local-rules-v2',
      note: 'Scores are explainable screening estimates, not hiring probabilities.',
    });
  } catch (error) {
    next(error);
  }
});

router.get('/', async (req, res, next) => {
  try {
    const [rows] = await pool.execute(
      `SELECT jm.job_id jobId, j.title, j.company, j.location,
              j.job_url jobUrl, s.code sourceCode,
              jm.match_score matchScore, jm.skill_score skillScore,
              jm.experience_score experienceScore, jm.location_score locationScore,
              jm.salary_score salaryScore, jm.strengths, jm.gaps,
              jm.explanation, jm.model_version modelVersion,
              jm.created_at calculatedAt
         FROM job_matches jm
         JOIN jobs j ON j.id = jm.job_id
         JOIN job_sources s ON s.id = j.source_id
        WHERE jm.user_id = ?
        ORDER BY jm.match_score DESC, jm.created_at DESC`, [USER_ID]
    );

    const data = rows.map(row => ({
      ...row,
      strengths: parseJson(row.strengths),
      gaps: parseJson(row.gaps),
    }));
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
});

router.get('/:jobId', async (req, res, next) => {
  try {
    const jobId = Number(req.params.jobId);
    if (!Number.isSafeInteger(jobId) || jobId <= 0) {
      return res.status(400).json({ success: false, message: 'Invalid job ID.' });
    }
    const context = await getCandidateContext();
    if (!context) return res.status(400).json({ success: false, message: 'Candidate profile not found.' });

    const [[job]] = await pool.execute(
      `SELECT id, title, company, location, description, work_mode workMode,
              salary_min salaryMin, salary_max salaryMax, job_url jobUrl
         FROM jobs WHERE id = ?`, [jobId]
    );
    if (!job) return res.status(404).json({ success: false, message: 'Job not found.' });

    const result = scoreJob(job, context.profile, context.resumeText);
    res.json({ success: true, data: { job, analysis: result } });
  } catch (error) {
    next(error);
  }
});

export default router;
