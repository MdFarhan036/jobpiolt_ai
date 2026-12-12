import { extractExperienceYears, extractSkills } from './skill-extractor.js';

const clamp = (value, min = 0, max = 100) => Math.max(min, Math.min(max, value));
const clean = value => String(value ?? '').trim().toLowerCase();
const asArray = value => Array.isArray(value) ? value : [];

const ROLE_GROUPS = [
  ['software developer', 'software engineer', 'full stack developer', 'full-stack developer', 'web developer', 'frontend developer', 'front end developer', 'backend developer', 'back end developer'],
  ['technical lead', 'tech lead', 'development lead', 'engineering lead', 'technical head'],
  ['project manager', 'technical project manager', 'delivery manager', 'program manager'],
  ['product manager', 'product owner', 'product lead'],
  ['crm developer', 'crm administrator', 'crm manager', 'technical operations', 'technical operations manager'],
  ['business analyst', 'business systems analyst', 'systems analyst'],
  ['engineering manager', 'development manager', 'software development manager'],
];

function normalizeText(value) {
  return clean(value).replace(/[^a-z0-9+#./\s-]/g, ' ').replace(/\s+/g, ' ');
}

function inferRequiredSkills(description, allJobSkills) {
  const text = clean(description);
  return allJobSkills.filter(skill => {
    const escaped = skill.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const index = text.indexOf(skill.toLowerCase());
    if (index < 0) return false;
    const context = text.slice(Math.max(0, index - 100), Math.min(text.length, index + skill.length + 100));
    return /(must have|required|mandatory|essential|minimum requirement|need to have)/i.test(context);
  });
}

function roleSimilarity(jobTitle, preferredRoles) {
  if (!preferredRoles.length) return 70;
  const title = normalizeText(jobTitle);
  let best = 0;
  for (const preferred of preferredRoles) {
    const role = normalizeText(preferred);
    if (!role) continue;
    if (title.includes(role) || role.includes(title)) best = Math.max(best, 100);
    const group = ROLE_GROUPS.find(items => items.some(item => role.includes(item) || item.includes(role)));
    if (group && group.some(item => title.includes(item))) best = Math.max(best, 88);
    const words = role.split(' ').filter(word => word.length > 2);
    const hits = words.filter(word => title.includes(word)).length;
    if (words.length) best = Math.max(best, Math.round((hits / words.length) * 75));
  }
  return clamp(best);
}

function requiredExperience(description = '') {
  const text = clean(description);
  const patterns = [
    /(?:minimum|min\.?|at least)\s*(\d+(?:\.\d+)?)\s*(?:\+\s*)?years?/i,
    /(\d+(?:\.\d+)?)\s*(?:-|to)\s*\d+(?:\.\d+)?\s*years?/i,
    /(\d+(?:\.\d+)?)\s*\+\s*years?/i,
    /experience\s*[:\-]?\s*(\d+(?:\.\d+)?)\s*years?/i,
  ];
  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match) return Number(match[1]);
  }
  return null;
}

function scoreExperience(candidateYears, requiredYears) {
  if (requiredYears == null || candidateYears == null) return 65;
  if (candidateYears >= requiredYears) return 100;
  if (requiredYears === 0) return 100;
  return clamp(Math.round((candidateYears / requiredYears) * 100));
}

function scoreLocation(job, preferredLocations) {
  if (!preferredLocations.length) return 70;
  const location = clean(job.location);
  const remote = clean(job.workMode) === 'remote' || /remote|work from home|wfh/i.test(location);
  if (remote && preferredLocations.some(item => /remote|india|anywhere/i.test(item))) return 100;
  if (preferredLocations.some(item => location.includes(clean(item)))) return 100;
  if (preferredLocations.some(item => /india|pan india/i.test(item)) && !/outside india|united states|uk|canada|australia/i.test(location)) return 85;
  return 30;
}

function scoreWorkMode(job, preferredModes) {
  if (!preferredModes.length) return 75;
  const mode = clean(job.workMode || 'unknown');
  if (preferredModes.map(clean).includes(mode)) return 100;
  if (mode === 'unknown') return 60;
  return 35;
}

function scoreSalary(job, profile) {
  const minExpected = Number(profile?.expectedSalaryMin || 0);
  const maxExpected = Number(profile?.expectedSalaryMax || 0);
  const minOffered = Number(job.salaryMin || 0);
  const maxOffered = Number(job.salaryMax || 0);
  if (!minExpected && !maxExpected) return 70;
  if (!minOffered && !maxOffered) return 60;
  const offeredLow = minOffered || maxOffered;
  const offeredHigh = maxOffered || minOffered;
  if (maxExpected && offeredLow > maxExpected) return 75;
  if (minExpected && offeredHigh < minExpected) return 25;
  if (minExpected && maxExpected && offeredHigh >= minExpected && offeredLow <= maxExpected) return 100;
  if (minExpected && offeredHigh >= minExpected) return 85;
  return 70;
}

export function scoreJob(job, profile = {}, resumeText = '') {
  const candidateSkills = new Set([
    ...asArray(profile.skills).map(item => typeof item === 'string' ? item : item?.name),
    ...extractSkills(resumeText),
  ].filter(Boolean).map(normalizeText));

  const jobText = [job.title, job.description].filter(Boolean).join('\n');
  const jobSkills = extractSkills(jobText);
  const requiredSkills = inferRequiredSkills(job.description || '', jobSkills);
  const matchedSkills = jobSkills.filter(skill => candidateSkills.has(normalizeText(skill)));
  const missingSkills = jobSkills.filter(skill => !candidateSkills.has(normalizeText(skill)));

  let skillScore;
  if (!jobSkills.length) {
    skillScore = 60;
  } else {
    const requiredMatched = requiredSkills.filter(skill => candidateSkills.has(normalizeText(skill))).length;
    const requiredScore = requiredSkills.length ? requiredMatched / requiredSkills.length : null;
    const overallScore = matchedSkills.length / jobSkills.length;
    skillScore = Math.round((requiredScore == null ? overallScore : requiredScore * 0.7 + overallScore * 0.3) * 100);
  }

  const preferredRoles = asArray(profile.preferredRoles || profile.preferred_roles);
  const roleScore = roleSimilarity(job.title, preferredRoles);
  const candidateYears = Number(profile.totalExperienceMonths || profile.total_experience_months || 0) / 12 || extractExperienceYears(resumeText);
  const requiredYears = requiredExperience(job.description || '');
  const experienceScore = scoreExperience(candidateYears, requiredYears);
  const locationScore = scoreLocation(job, asArray(profile.preferredLocations || profile.preferred_locations));
  const workModeScore = scoreWorkMode(job, asArray(profile.preferredWorkModes || profile.preferred_work_modes));
  const salaryScore = scoreSalary(job, profile);

  const matchScore = Math.round(
    skillScore * 0.50 + roleScore * 0.20 + experienceScore * 0.15 +
    locationScore * 0.08 + workModeScore * 0.03 + salaryScore * 0.04
  );

  const strengths = matchedSkills.slice(0, 15);
  const gaps = missingSkills.slice(0, 15);
  const scoreBreakdown = {
    skills: skillScore,
    role: roleScore,
    experience: experienceScore,
    location: locationScore,
    workMode: workModeScore,
    salary: salaryScore,
  };

  const explanation = [
    `Estimated ${matchScore}% compatibility.`,
    `Skills: ${skillScore}%; role: ${roleScore}%; experience: ${experienceScore}%; location: ${locationScore}%; work mode: ${workModeScore}%; salary: ${salaryScore}%.`,
    requiredYears == null ? 'The listing did not state a clear minimum experience requirement.' : `The listing appears to require approximately ${requiredYears}+ years of experience.`,
    requiredSkills.length ? `${requiredSkills.length} required skill(s) were detected.` : 'No explicitly required skills were confidently identified.',
    'This is a local rule-based screening estimate, not an AI hiring prediction or guarantee of eligibility.',
  ].join(' ');

  return {
    matchScore,
    skillScore,
    experienceScore,
    locationScore,
    salaryScore,
    workModeScore,
    strengths,
    gaps,
    requiredSkills,
    matchedRequiredSkills: requiredSkills.filter(skill => candidateSkills.has(normalizeText(skill))),
    scoreBreakdown,
    candidateExperienceYears: candidateYears ?? null,
    requiredExperienceYears: requiredYears,
    explanation,
  };
}
