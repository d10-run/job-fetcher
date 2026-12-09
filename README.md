# Job Finder Agent (GitHub Pages version)

Every morning a GitHub Action searches Adzuna for .NET + Agentic AI jobs in India, scores each one against your skills (0–100) and publishes a ranked page on GitHub Pages. Your API keys stay in GitHub Secrets and are never visible on the page.

You click **Apply** yourself – the agent never logs in or applies anywhere.

---

## Setup (about 20 minutes, no coding)

### 1. Get a free Adzuna key
Sign up at https://developer.adzuna.com and copy your **App ID** and **App Key**.

(Optional) For AI scoring with reasons: sign up at https://console.groq.com and create an **API key**.

### 2. Create the repository
1. On GitHub: **New repository** → name `job-finder` → **Public** (GitHub Pages is free for public repos) → Create.
2. Click **uploading an existing file**, then drag in the `scripts` and `site` folders and `README.md` from the unzipped folder → **Commit changes**.

### 3. Add the workflow file (folders starting with "." often don't upload by drag and drop)
1. In the repo click **Add file → Create new file**.
2. File name: `.github/workflows/jobs.yml`
3. Open `jobs.yml` from the unzipped `.github/workflows` folder (or `jobs.yml.txt`) in Notepad, copy everything, paste it in → **Commit changes**.

### 4. Add your keys as secrets
**Settings → Secrets and variables → Actions → New repository secret**, add:

| Name | Value |
|---|---|
| `ADZUNA_APP_ID` | your Adzuna App ID |
| `ADZUNA_APP_KEY` | your Adzuna App Key |
| `LLM_API_KEY` | your Groq key (optional) |

### 5. Turn on GitHub Pages
**Settings → Pages → Build and deployment → Source: GitHub Actions**.

### 6. Run it the first time
**Actions** tab → **Find jobs daily** → **Run workflow**. Wait about 1–2 minutes for a green tick.

Your page is at: `https://<your-github-username>.github.io/job-finder/` – bookmark it.

---

## Daily use
- The job list refreshes automatically every morning (around 8 AM IST; GitHub may run it a little late).
- Need fresh results now? **Actions → Find jobs daily → Run workflow**.
- Use **Min score** (start at 60), click **Apply**, and set the status. Statuses are saved in your browser on that device.

## Change what it searches for
Edit `scripts/profile.mjs` on GitHub (pencil icon): searches, cities, skills, excluded words → **Commit**. The next run uses the new settings.

## Good to know
- The repo and page are public: anyone with the link can see the job list (not your keys or your statuses).
- GitHub pauses scheduled workflows after 60 days with no commits to the repo. If that happens, open Actions and re-enable it, or make any small commit.
- Jobs come from Adzuna's India listings. Naukri and LinkedIn are not read directly (their terms forbid automated access) – keep their email alerts on.
- Other AI providers: add secrets `LLM_BASE_URL` (e.g. `https://api.openai.com/v1`) and `LLM_MODEL` (e.g. `gpt-4o-mini`) with an OpenAI key in `LLM_API_KEY`.
