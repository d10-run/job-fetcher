# Job Tracker – Rust Job Agent + Dashboard (PWA)

Four times a day (10 AM, 1 PM, 4 PM, 8 PM IST) a GitHub Action runs a **Rust** agent that:

1. Uses **Groq web search** to find public job listings on **LinkedIn, Naukri, Indeed, Foundit, Instahyre, Glassdoor, Hirist** and company career pages, plus free **Remotive** remote jobs.
2. Removes dead links and duplicates, and keeps history from earlier runs (30 days).
3. Scores every new job against your profile (keywords + Groq AI) with a reason and missing skills.
4. Writes a **cover letter / application email** for the best new jobs (score 60+), and picks up a **recruiter email** when the posting shows one.
5. Publishes your dashboard to GitHub Pages.

The dashboard tracks **Not applied, Applied, Applied today, Interviews, Offers, Rejected**, shows applications per day, jobs by source, and opens each cover letter ready to copy or send from your email app. It installs as an app (PWA) and works offline.

You apply yourself – the agent never logs in to any site or applies for you.

---

## Setup

1. **Groq key (free):** https://console.groq.com → API Keys → Create API Key.
2. **Repo secret:** Settings → Secrets and variables → Actions → New repository secret → Name `GROQ_API_KEY`.
3. **Dashboard login secrets:** add `DASHBOARD_EMAIL` and `DASHBOARD_PASSWORD` as repository secrets. The Pages workflow injects these into the published dashboard at deploy time.
4. **Pages:** Settings → Pages → Source: **GitHub Actions**. The repo must be **Public**.
5. **First run:** Actions → **Job Agent** → Run workflow (first run ~3–5 min while Rust compiles; later runs are faster thanks to caching).
6. Open `https://sandeep-miriyala.github.io/job-finder/` → **Install app** (Android/desktop) or Share → Add to Home Screen (iPhone).

## Project structure

| Path | What it is |
|---|---|
| `agent/src/main.rs` | The Rust agent (search, link check, scoring, cover letters, history) |
| `agent/Cargo.toml` | Rust dependencies |
| `profile.json` | **Your settings** – name, email, phone, summary, search lines, skills, limits |
| `site/index.html` | Dashboard (tracker, charts, cover letters) |
| `site/sw.js`, `site/manifest.webmanifest`, `site/icons/` | PWA (install + offline) |
| `.github/workflows/job-agent.yml` | Schedule: 10 AM, 1 PM, 4 PM, 8 PM IST |

## Change what it searches for
Edit `profile.json` → `searches`. They run in 4 groups of 4 – the first 4 lines at 10 AM, the next 4 at 1 PM, then 4 PM, then 8 PM – so every site is covered once a day. Write them like Google searches, e.g. `site:naukri.com .NET technical lead Hyderabad`.

## Tracker data
- Your statuses (Applied, Interview…) and edited letters are saved in the browser on each device.
- Use **Backup** to download them and **Restore** on another device.

## Good to know
- One day uses about 16 web searches + up to 120 AI scores + up to 32 cover letters, within Groq's free daily limits. If Groq hits a limit, the run continues with keyword scores.
- AI web search can occasionally return an old or filled posting. Dead links are removed automatically, but check the job page before applying.
- Recruiter emails appear only when the posting itself shows one – the agent never guesses emails.
- GitHub can start scheduled runs a little late, and pauses schedules after 60 days with no commits (re-enable in the Actions tab).
