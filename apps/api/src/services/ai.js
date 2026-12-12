export async function createCoverLetter({job,profile,resumeText}){
 const apiKey=process.env.OPENAI_API_KEY;
 if(apiKey){
  const prompt=`Write a truthful, concise, tailored job application cover letter (180-240 words). Never invent qualifications. Use only candidate facts supplied. Candidate profile: ${JSON.stringify(profile)}. Resume text: ${(resumeText||'').slice(0,9000)}. Job: ${JSON.stringify({title:job.title,company:job.company,location:job.location,description:(job.description||'').slice(0,5000)})}. Return only the letter.`;
  const response=await fetch('https://api.openai.com/v1/chat/completions',{method:'POST',headers:{Authorization:`Bearer ${apiKey}`,'Content-Type':'application/json'},body:JSON.stringify({model:process.env.OPENAI_MODEL||'gpt-4o-mini',messages:[{role:'system',content:'You help prepare truthful job application materials.'},{role:'user',content:prompt}],temperature:0.4})});
  if(!response.ok) throw new Error(`AI provider error (${response.status}). Check OPENAI_API_KEY and try again.`);
  const data=await response.json(); return data.choices?.[0]?.message?.content?.trim()||'';
 }
 const name=profile?.fullName||'Applicant';
 return `Dear Hiring Team,

I am writing to express my interest in the ${job.title} position at ${job.company}. My background includes ${profile?.headline||'relevant professional experience'}${profile?.summary?`. ${profile.summary}`:''}

I am interested in bringing my experience and skills to your team. The responsibilities described for this position align with my professional interests, and I would welcome the opportunity to discuss how my background could contribute to your organization.

Thank you for your time and consideration.

Sincerely,
${name}`;
}
