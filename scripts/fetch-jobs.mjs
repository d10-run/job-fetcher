// Runs inside GitHub Actions: finds jobs with ONE free Groq key (+ free Remotive), scores them, writes site/jobs.json
import { writeFileSync, mkdirSync } from "node:fs";
import { profile } from "./profile.mjs";
import { keywordScore, llmScore } from "./score.mjs";

const stripHtml = (s) =>
  String(s || "")
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const cutoff = Date.now() - profile.maxDaysOld * 86400000;
const recent = (date) => !date || isNaN(new Date(date)) || new Date(date).getTime() >= cutoff;
const locationOk = (loc) => profile.allowedLocations.some((l) => String(loc || "").toLowerCase().includes(l));
const log = (...a) => console.log(...a);

async function getJson(url, options) {
  const res = await fetch(url, { ...options, headers: { "User-Agent": "job-finder-agent", ...(options?.headers || {}) } });
  if (!res.ok) throw new Error(`${res.status} ${url.split("?")[0]}`);
  return res.json();
}

// ---------- Source 1: Groq web search (one free Groq key) ----------
const GROQ_KEY = process.env.GROQ_API_KEY || process.env.LLM_API_KEY;

function parseJsonLoose(text) {
  const t = String(text || "").replace(/```(json)?/g, "");
  const start = t.indexOf("{"), end = t.lastIndexOf("}");
  if (start < 0 || end < start) return null;
  try { return JSON.parse(t.slice(start, end + 1)); } catch { return null; }
}

// Drop links that are clearly dead (404/410 or no such site). Sites that block bots (403 etc.) are kept.
async function linkAlive(url) {
  if (!/^https?:\/\//.test(url || "")) return false;
  try {
    const res = await fetch(url, { method: "GET", redirect: "follow", signal: AbortSignal.timeout(8000), headers: { "User-Agent": "Mozilla/5.0" } });
    return res.status !== 404 && res.status !== 410;
  } catch (e) {
    return e.name === "TimeoutError"; // slow site: keep; DNS / connection failure: drop
  }
}

async function groqSearch() {
  if (!GROQ_KEY) return log("Groq search: skipped (add GROQ_API_KEY secret)"), [];
  const model = process.env.SEARCH_MODEL || "groq/compound-mini";
  const out = [];
  for (const query of profile.aiSearches) {
    try {
      const data = await getJson("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${GROQ_KEY}` },
        body: JSON.stringify({
          model,
          temperature: 0,
          messages: [
            {
              role: "system",
              content:
                "You find real, currently open job postings using web search. Only include jobs you actually found in search results, " +
                "with the exact URL of the job posting or the company careers page. Never invent jobs or links. " +
                'Reply ONLY with JSON: {"jobs":[{"title":"","company":"","location":"","url":"","posted":"YYYY-MM-DD or empty","summary":"skills and experience asked, one or two sentences"}]}',
            },
            { role: "user", content: `Search the web and list up to 10 job postings for: ${query}` },
          ],
        }),
      });
      const parsed = parseJsonLoose(data.choices?.[0]?.message?.content);
      for (const j of parsed?.jobs || []) {
        if (!j.title || !j.url) continue;
        out.push({
          id: `ai-${String(j.url).toLowerCase()}`,
          title: String(j.title),
          company: String(j.company || "Unknown"),
          location: String(j.location || ""),
          description: String(j.summary || ""),
          url: String(j.url),
          posted: j.posted && !isNaN(new Date(j.posted)) ? j.posted : "",
          salary: "",
          source: "Groq web search",
        });
      }
    } catch (e) {
      log(`Groq search "${query.slice(0, 40)}…": ${e.message}`);
    }
  }
  // check links in parallel
  const alive = await Promise.all(out.map((j) => linkAlive(j.url)));
  const kept = out.filter((_, i) => alive[i]);
  log(`Groq search: ${out.length} found, ${kept.length} with working links`);
  return kept;
}

// ---------- Source 2: Remotive (free, no key) ----------
async function remotive() {
  const out = [];
  for (const q of profile.remotiveSearches) {
    try {
      const data = await getJson(`https://remotive.com/api/remote-jobs?search=${encodeURIComponent(q)}&limit=50`);
      for (const j of data.jobs || []) {
        const loc = j.candidate_required_location || "Remote";
        if (!locationOk(loc)) continue;
        out.push({
          id: `remotive-${j.id}`,
          title: j.title,
          company: j.company_name,
          location: `Remote (${loc})`,
          description: stripHtml(j.description).slice(0, 3000),
          url: j.url,
          posted: j.publication_date,
          salary: j.salary || "",
          source: "Remotive",
        });
      }
    } catch (e) {
      log(`Remotive "${q}": ${e.message}`);
    }
  }
  log(`Remotive: ${out.length} jobs`);
  return out;
}

// ---------- Source 3: Greenhouse company boards (free, no key) ----------
async function greenhouse() {
  const out = [];
  for (const token of profile.greenhouseCompanies) {
    try {
      const data = await getJson(`https://boards-api.greenhouse.io/v1/boards/${encodeURIComponent(token)}/jobs?content=true`);
      for (const j of data.jobs || []) {
        const loc = j.location?.name || "";
        if (!locationOk(loc)) continue;
        out.push({
          id: `gh-${j.id}`,
          title: j.title,
          company: token,
          location: loc,
          description: stripHtml(j.content).slice(0, 3000),
          url: j.absolute_url,
          posted: j.updated_at,
          salary: "",
          source: "Company site",
        });
      }
    } catch (e) {
      log(`Greenhouse "${token}": ${e.message}`);
    }
  }
  log(`Greenhouse: ${out.length} jobs`);
  return out;
}

// ---------- Source 4: Lever company boards (free, no key) ----------
async function lever() {
  const out = [];
  for (const token of profile.leverCompanies) {
    try {
      const data = await getJson(`https://api.lever.co/v0/postings/${encodeURIComponent(token)}?mode=json`);
      for (const j of Array.isArray(data) ? data : []) {
        const loc = j.categories?.location || j.categories?.allLocations?.join(", ") || "";
        if (!locationOk(loc) && j.workplaceType !== "remote") continue;
        out.push({
          id: `lever-${j.id}`,
          title: j.text,
          company: token,
          location: loc || "Remote",
          description: String(j.descriptionPlain || "").slice(0, 3000),
          url: j.hostedUrl,
          posted: j.createdAt ? new Date(j.createdAt).toISOString() : "",
          salary: "",
          source: "Company site",
        });
      }
    } catch (e) {
      log(`Lever "${token}": ${e.message}`);
    }
  }
  log(`Lever: ${out.length} jobs`);
  return out;
}

// ---------- Run ----------
const all = [...(await groqSearch()), ...(await remotive()), ...(await greenhouse()), ...(await lever())].filter(
  (j) => j.title && j.url && recent(j.posted)
);

// Remove duplicates
const seen = new Set();
const jobs = [];
for (const job of all) {
  const k = `${job.title.toLowerCase()}|${String(job.company).toLowerCase()}`;
  if (seen.has(job.id) || seen.has(k)) continue;
  seen.add(job.id);
  seen.add(k);
  jobs.push(job);
}

// Keyword score + filter
const scored = jobs.map((j) => ({ ...j, ...keywordScore(j), ai: false })).filter((j) => j.score >= 20);
scored.sort((a, b) => b.score - a.score);

// AI re-score of the top 15 (same Groq key)
for (const j of scored.slice(0, 15)) {
  const r = await llmScore(j);
  if (r) Object.assign(j, { score: Math.round((j.score + r.score) / 2), reason: r.reason, missing: r.missing, ai: true });
}
scored.sort((a, b) => b.score - a.score);

mkdirSync("site", { recursive: true });
writeFileSync(
  "site/jobs.json",
  JSON.stringify(
    {
      fetchedAt: new Date().toISOString(),
      total: jobs.length,
      aiEnabled: Boolean(GROQ_KEY),
      jobs: scored.slice(0, 150).map(({ description, matched, ...rest }) => rest),
    },
    null,
    1
  )
);
log(`Scanned ${jobs.length} jobs, saved ${Math.min(scored.length, 150)} matches.`);
