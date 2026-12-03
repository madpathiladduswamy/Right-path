# PATHLY AI

**Don't just choose a career. Build your path.**

PATHLY AI is a personal AI Career OS built for students after Class 10, Intermediate (11–12), and college—especially first-year Indian engineering students—to move from scattered resources to structured daily execution.

---

## Core Features

1. **Student Onboarding & Profile**: Captures education stage, branch/stream, skill level, interests, current skills, career goals, and daily available study time. Includes a 1-click **Demo Student Journey** (Ananya Sharma, 1st-Year B.Tech CSE, beginner, AI/ML interest, 2 hrs/day).
2. **Career Discovery**: Server-side Gemini AI recommends 3 tailored career paths, explains why each fits, separates existing vs. missing skills, and displays an explicit non-aptitude disclaimer.
3. **Personalised 30-Day Roadmap**: Generates 4 progressive weekly sprints with checkable milestones, reputable learning resource types, and weekly hands-on mini-projects.
4. **Daily Action Planner**: Breaks the active roadmap week into 3 achievable daily tasks calibrated to the student's daily study budget, with completion tracking and day-by-day progression.
5. **Opportunities Explorer**: Searchable, filterable board of sample hackathons, internships, workshops, guided projects, and competitions—transparently labeled as illustrative sample data without fabricated deadlines or unverified URLs.
6. **Context-Aware AI Career Mentor**: Interactive mentor chat grounded in the student's saved profile, chosen career path, roadmap progress, and today's tasks.
7. **Progress Dashboard**: Live completion metrics, weekly sprint bars, and a dynamically computed **Next Recommended Action**.

---

## Architecture & Security

- **Frontend**: React 19, TypeScript, Tailwind CSS v4, Lucide icons (`src/`). Student profile, roadmap progress, daily planner state (`completedDayNumbers` / `completedDaysCount`), and demo progress persist in `localStorage`.
- **Backend**: Node.js 22+ and Express 4 (`server.ts`, `server/gemini.ts`, `server/fallbacks.ts`, `server/rateLimit.ts`) calling `@google/genai` exclusively on the server using `process.env.GEMINI_API_KEY`.
- **Model Failover & Error Handling**: Live requests target `gemini-4-hydrogen` with automatic failover to `gemini-3.1-flash-lite` on HTTP `429` (`RESOURCE_EXHAUSTED`), `503` (`UNAVAILABLE`), `502`, `504`, or high-demand errors. Raw API JSON errors are sanitized into plain-language guidance before reaching the UI.
- **Honest Sourcing & Fallbacks**:
  - **Career Discovery, 30-Day Roadmap, and Daily Planner**: Display structured offline starter fallbacks with an explicit notice banner and Retry button if all Gemini models fail.
  - **AI Career Mentor**: Always requires a live Gemini response and shows a clear error banner with Retry on failure rather than presenting offline text as a live AI reply.
  - **Demo & Sample Data**: Preloaded demo journey data is explicitly labeled `"Sample Demo"`, and sample opportunities are labeled as illustrative examples with no fabricated deadlines or registration URLs.
- **Security & Rate Limiting**: Per-IP sliding-window rate limiting (`/api/career/*`) protects Gemini quota with safe built-in defaults (`RATE_LIMIT_WINDOW_MS=60000`, `RATE_LIMIT_MAX_REQUESTS=20`). `.env.example` contains placeholders only; API keys never appear in frontend bundles.

---

## Project Structure

- `server.ts` — Express server entry point, `/api/*` endpoints, rate limiter, and Express 4 production static/SPA routing (`dist/index.html`)
- `server/` — `gemini.ts` (Gemini client, failover, error classification), `fallbacks.ts`, `rateLimit.ts`
- `shared/` — `types.ts`, `validation.ts`, `demoData.ts`
- `src/` — React application (`App.tsx`, `components/`, `lib/api.ts`, `lib/storage.ts`, `assets/`)
- `tests/` — `validators.test.ts` (Node test runner suite)
- `Dockerfile`, `.dockerignore` — Multi-stage production container build for Cloud Run
- `.env.example`, `.gitignore` — Environment placeholder template and secret/build exclusions

---

## Local Development

### Prerequisites

- Node.js 22+
- A Gemini API key

### Setup

1. Clone the repository and install dependencies:
   ```bash
   npm install
   ```
2. Create a `.env` file from `.env.example` and add your Gemini API key:
   ```bash
   cp .env.example .env
   # Edit .env and set GEMINI_API_KEY=...
   ```
   Optional server rate-limiting variables (`RATE_LIMIT_WINDOW_MS`, default `60000`; `RATE_LIMIT_MAX_REQUESTS`, default `20` per IP) use safe built-in defaults and are optional.
3. Start the development server (Express API + Vite middleware on port `3000`):
   ```bash
   npm run dev
   ```
4. Verify TypeScript types, tests, and production server:
   ```bash
   npm run lint
   npm test
   npm run build
   NODE_ENV=production npm start
   ```

---

## Google Cloud Run Deployment

The included multi-stage `Dockerfile` installs dependencies (`npm install`), builds the Vite frontend (`npm run build`), prunes dev dependencies, and starts the Express server (`node server.ts`) as the non-root `node` user listening on `0.0.0.0:$PORT` (default `3000`; Cloud Run injects `PORT` automatically).

```bash
gcloud run deploy pathly-ai \
  --source . \
  --platform managed \
  --region asia-south1 \
  --allow-unauthenticated \
  --set-env-vars NODE_ENV=production \
  --set-secrets GEMINI_API_KEY=GEMINI_API_KEY:latest
```
