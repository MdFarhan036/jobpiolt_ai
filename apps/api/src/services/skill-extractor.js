/**
 * Lightweight, local resume/job skill extraction.
 * This is a deterministic taxonomy matcher, not an LLM. Extend SKILL_CATALOG
 * as needed; matching uses word boundaries to reduce accidental substring hits.
 */
export const SKILL_CATALOG = [
  { name: 'JavaScript', aliases: ['javascript', 'js', 'ecmascript'] },
  { name: 'TypeScript', aliases: ['typescript', 'ts'] },
  { name: 'React', aliases: ['react', 'react.js', 'reactjs'] },
  { name: 'Node.js', aliases: ['node.js', 'nodejs', 'node js'] },
  { name: 'Express.js', aliases: ['express', 'express.js', 'expressjs'] },
  { name: 'Next.js', aliases: ['next.js', 'nextjs'] },
  { name: 'HTML', aliases: ['html', 'html5'] },
  { name: 'CSS', aliases: ['css', 'css3'] },
  { name: 'Bootstrap', aliases: ['bootstrap'] },
  { name: 'Tailwind CSS', aliases: ['tailwind', 'tailwind css'] },
  { name: 'Python', aliases: ['python'] },
  { name: 'Java', aliases: ['java'] },
  { name: 'PHP', aliases: ['php'] },
  { name: 'C++', aliases: ['c++', 'cpp'] },
  { name: 'C#', aliases: ['c#', 'c sharp'] },
  { name: 'SQL', aliases: ['sql', 'structured query language'] },
  { name: 'MySQL', aliases: ['mysql'] },
  { name: 'PostgreSQL', aliases: ['postgresql', 'postgres'] },
  { name: 'MongoDB', aliases: ['mongodb', 'mongo db'] },
  { name: 'Redis', aliases: ['redis'] },
  { name: 'REST APIs', aliases: ['rest api', 'rest apis', 'restful api', 'restful apis'] },
  { name: 'GraphQL', aliases: ['graphql'] },
  { name: 'Git', aliases: ['git', 'github', 'gitlab'] },
  { name: 'Docker', aliases: ['docker', 'containerization'] },
  { name: 'Kubernetes', aliases: ['kubernetes', 'k8s'] },
  { name: 'AWS', aliases: ['aws', 'amazon web services'] },
  { name: 'Azure', aliases: ['microsoft azure', 'azure'] },
  { name: 'Google Cloud', aliases: ['google cloud', 'gcp'] },
  { name: 'Linux', aliases: ['linux'] },
  { name: 'Nginx', aliases: ['nginx'] },
  { name: 'CI/CD', aliases: ['ci/cd', 'continuous integration', 'continuous deployment'] },
  { name: 'Playwright', aliases: ['playwright'] },
  { name: 'Selenium', aliases: ['selenium'] },
  { name: 'Jest', aliases: ['jest'] },
  { name: 'Postman', aliases: ['postman'] },
  { name: 'Figma', aliases: ['figma'] },
  { name: 'React Native', aliases: ['react native'] },
  { name: 'Flutter', aliases: ['flutter'] },
  { name: 'Machine Learning', aliases: ['machine learning', 'ml'] },
  { name: 'Generative AI', aliases: ['generative ai', 'genai', 'gen ai'] },
  { name: 'OpenAI API', aliases: ['openai api', 'openai'] },
  { name: 'Prompt Engineering', aliases: ['prompt engineering'] },
  { name: 'Data Analysis', aliases: ['data analysis', 'data analytics'] },
  { name: 'Power BI', aliases: ['power bi'] },
  { name: 'Tableau', aliases: ['tableau'] },
  { name: 'Excel', aliases: ['microsoft excel', 'excel', 'advanced excel'] },
  { name: 'CRM', aliases: ['crm', 'customer relationship management'] },
  { name: 'Lead Management', aliases: ['lead management', 'lead generation'] },
  { name: 'Salesforce', aliases: ['salesforce'] },
  { name: 'HubSpot', aliases: ['hubspot'] },
  { name: 'Project Management', aliases: ['project management', 'project planning'] },
  { name: 'Agile', aliases: ['agile', 'scrum'] },
  { name: 'Jira', aliases: ['jira'] },
  { name: 'Product Management', aliases: ['product management', 'product strategy'] },
  { name: 'Business Analysis', aliases: ['business analysis', 'business analyst'] },
  { name: 'Team Leadership', aliases: ['team leadership', 'team management', 'people management'] },
  { name: 'Digital Marketing', aliases: ['digital marketing'] },
  { name: 'SEO', aliases: ['seo', 'search engine optimization'] },
  { name: 'Google Analytics', aliases: ['google analytics', 'ga4'] },
  { name: 'Communication', aliases: ['communication skills', 'stakeholder communication'] },
  { name: 'Problem Solving', aliases: ['problem solving', 'analytical thinking'] },
];

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function hasPhrase(text, phrase) {
  const escaped = phrase.toLowerCase().split(/\s+/).map(escapeRegex).join('\\s+');
  return new RegExp(`(^|[^a-z0-9+#])${escaped}($|[^a-z0-9+#])`, 'i').test(text);
}

export function extractSkills(text = '') {
  const source = String(text).toLowerCase();
  if (!source.trim()) return [];
  return SKILL_CATALOG
    .filter(skill => skill.aliases.some(alias => hasPhrase(source, alias)))
    .map(skill => skill.name)
    .sort((a, b) => a.localeCompare(b));
}

export function extractExperienceYears(text = '') {
  const source = String(text).toLowerCase();
  const patterns = [
    /(?:total\s+)?(?:professional\s+)?experience\s*[:\-]?\s*(\d+(?:\.\d+)?)\s*\+?\s*years?/i,
    /(\d+(?:\.\d+)?)\s*\+?\s*years?\s+of\s+(?:professional\s+)?experience/i,
    /(\d+(?:\.\d+)?)\s*\+?\s*years?\s+experience/i,
  ];
  for (const pattern of patterns) {
    const match = source.match(pattern);
    if (match) return Number(match[1]);
  }
  return null;
}
