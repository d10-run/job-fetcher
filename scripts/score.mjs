import { profile } from "./profile.mjs";

// Whole-word match for plain words (so "rag" doesn't match "storage"), substring for ".net", "c#" etc.
const has = (text, word) =>
  /^[a-z0-9 ]+$/.test(word) ? new RegExp(`\\b${word}\\b`).test(text) : text.includes(word);

// Keyword score 0–100 with the matched / missing skills
export function keywordScore(job) {
  const text = `${job.title} ${job.description} ${job.company}`.toLowerCase();
  const title = job.title.toLowerCase();
  const loc = job.location.toLowerCase();

  const core = profile.coreSkills.filter((s) => has(text, s));
  const ai = profile.aiSkills.filter((s) => has(text, s));

  let score = 0;
  score += Math.min(core.length * 6, 30);
  score += Math.min(ai.length * 8, 30);
  if (profile.goodTitles.some((t) => has(title, t))) score += 15;
  if (profile.goodLocations.some((l) => has(loc, l) || has(text, l))) score += 10;
  if (profile.domainBonus.some((d) => has(text, d))) score += 5;

  // Experience like "10+ years", "8-12 years"
  const m = text.match(/(\d{1,2})\s*(?:\+|-|to)?\s*(\d{1,2})?\s*(?:\+)?\s*(?:years|yrs)/);
  if (m) {
    const min = parseInt(m[1], 10);
    if (min >= 7 && min <= profile.experienceYears) score += 10;
    else if (min < 4) score -= 15;
  }

  if (profile.exclude.some((x) => has(text, x))) score -= 50;

  const missing = [...profile.coreSkills.slice(0, 5), ...profile.aiSkills.slice(0, 4)].filter(
    (s) => !core.includes(s) && !ai.includes(s)
  );

  return {
    score: Math.max(0, Math.min(100, score)),
    matched: [...core, ...ai],
    reason: core.length || ai.length ? `Matches: ${[...core, ...ai].slice(0, 6).join(", ")}` : "Few skill matches",
    missing: missing.slice(0, 4),
  };
}

// Optional: ask an LLM (OpenAI-compatible API, e.g. Groq or OpenAI) to re-score the top jobs
export async function llmScore(job) {
  const key = process.env.GROQ_API_KEY || process.env.LLM_API_KEY;
  if (!key) return null;
  const base = process.env.LLM_BASE_URL || "https://api.groq.com/openai/v1";
  const model = process.env.LLM_MODEL || "llama-3.1-8b-instant";

  const prompt = `You are a recruiter. Score how well this job fits the candidate (0-100).
Candidate: ${profile.summary}
Job title: ${job.title}
Company: ${job.company}
Location: ${job.location}
Description: ${job.description.slice(0, 1500)}
Reply ONLY with JSON: {"score": number, "reason": "one short sentence", "missing": ["skill", "skill"]}`;

  try {
    const res = await fetch(`${base}/chat/completions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify({
        model,
        temperature: 0,
        response_format: { type: "json_object" },
        messages: [{ role: "user", content: prompt }],
      }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    const out = JSON.parse(data.choices[0].message.content);
    if (typeof out.score !== "number") return null;
    return { score: Math.round(out.score), reason: String(out.reason || ""), missing: out.missing || [] };
  } catch {
    return null;
  }
}
