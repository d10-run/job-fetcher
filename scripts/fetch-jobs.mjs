// Runs inside GitHub Actions: fetches jobs, scores them, writes site/jobs.json
import { writeFileSync, mkdirSync } from "node:fs";
import { profile } from "./profile.mjs";
import { keywordScore, llmScore } from "./score.mjs";

const { ADZUNA_APP_ID, ADZUNA_APP_KEY } = process.env;
if (!ADZUNA_APP_ID || !ADZUNA_APP_KEY) {
  console.error("Missing ADZUNA_APP_ID / ADZUNA_APP_KEY. Add them in Settings → Secrets and variables → Actions.");
  process.exit(1);
}

async function adzunaSearch(what, where) {
  const params = new URLSearchParams({
    app_id: ADZUNA_APP_ID,
    app_key: ADZUNA_APP_KEY,
    what,
    results_per_page: "30",
    max_days_old: String(profile.maxDaysOld),
    sort_by: "date",
    "content-type": "application/json",
  });
  if (where) params.set("where", where);
  const res = await fetch(`https://api.adzuna.com/v1/api/jobs/in/search/1?${params}`);
  if (!res.ok) {
    console.warn(`Adzuna ${res.status} for "${what}" in "${where}"`);
    return [];
  }
  const data = await res.json();
  return (data.results || []).map((r) => ({
    id: String(r.id),
    title: r.title || "",
    company: r.company?.display_name || "Unknown",
    location: r.location?.display_name || "",
    description: (r.description || "").replace(/<[^>]+>/g, ""),
    url: r.redirect_url,
    posted: r.created,
    salary: r.salary_min ? `₹${Math.round(r.salary_min / 100000)}–${Math.round((r.salary_max || r.salary_min) / 100000)} LPA` : "",
    source: "Adzuna",
  }));
}

// 1. Collect (one search at a time to stay within API rate limits)
const all = [];
for (const what of profile.searches) {
  for (const where of profile.locations) {
    all.push(...(await adzunaSearch(what, where).catch(() => [])));
  }
}

// 2. Remove duplicates
const seen = new Set();
const jobs = [];
for (const job of all) {
  const k = `${job.title.toLowerCase()}|${job.company.toLowerCase()}`;
  if (seen.has(job.id) || seen.has(k)) continue;
  seen.add(job.id);
  seen.add(k);
  jobs.push(job);
}

// 3. Keyword score + filter
const scored = jobs.map((j) => ({ ...j, ...keywordScore(j), ai: false })).filter((j) => j.score >= 20);
scored.sort((a, b) => b.score - a.score);

// 4. Optional AI re-score of the top 15
const top = scored.slice(0, 15);
for (const j of top) {
  const r = await llmScore(j);
  if (r) Object.assign(j, { score: Math.round((j.score + r.score) / 2), reason: r.reason, missing: r.missing, ai: true });
}
scored.sort((a, b) => b.score - a.score);

// 5. Save for the web page (descriptions trimmed to keep the file small)
mkdirSync("site", { recursive: true });
writeFileSync(
  "site/jobs.json",
  JSON.stringify(
    {
      fetchedAt: new Date().toISOString(),
      total: jobs.length,
      aiEnabled: Boolean(process.env.LLM_API_KEY),
      jobs: scored.slice(0, 150).map(({ description, matched, ...rest }) => rest),
    },
    null,
    1
  )
);
console.log(`Scanned ${jobs.length} jobs, saved ${Math.min(scored.length, 150)} matches.`);
