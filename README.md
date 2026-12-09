# Job Finder Agent (one free Groq key)

Every morning a GitHub Action asks Groq to **search the web** for .NET + Agentic AI jobs in India, checks the links work, scores each job against your skills (0–100) and publishes your page. Remote jobs from Remotive are added for free (no key).

You click **Apply** yourself – the agent never logs in or applies anywhere.

## Setup (only ONE key)
1. **Groq key (free):** https://console.groq.com → API Keys → Create API Key → copy it.
2. **Repo secret:** GitHub repo → Settings → Secrets and variables → Actions → New repository secret
   - Name: `GROQ_API_KEY`
   - Secret: your Groq key
3. **Pages:** Settings → Pages → Source: **GitHub Actions**.
4. **Run:** Actions → **Find jobs daily** → **Run workflow** → wait for the green tick.
5. Open `https://sandeep-miriyala.github.io/job-finder/` and install it as an app.

## Install as an app (PWA)
- Android (Chrome): tap **Install app**, or menu ⋮ → Add to Home screen.
- iPhone (Safari): Share → Add to Home Screen.
- Laptop (Chrome/Edge): click **Install app** or the install icon in the address bar.
Works offline with the last saved job list.

## Daily use
- Refreshes automatically every morning (~8 AM IST). Need it now? Actions → Find jobs daily → Run workflow.
- Use **Min score** (start at 60), click **Apply**, set the status. Statuses are saved on that device.

## Change what it searches for
Edit `scripts/profile.mjs` (pencil icon on GitHub) → change the `aiSearches` sentences, skills or excluded words → Commit.

## Good to know
- Free Groq limits are per day; one run uses about 20 requests (4 web searches + up to 15 scores), well inside the free tier.
- AI web search can occasionally return an old or wrong posting. Broken links are removed automatically, but always check the job page before applying.
- Naukri and LinkedIn are not read directly (their terms forbid automated access) – keep their email alerts on.
- GitHub pauses scheduled runs after 60 days with no commits; re-enable in the Actions tab if needed.
