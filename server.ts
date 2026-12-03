import "dotenv/config";
import express, { type NextFunction, type Request, type Response } from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import {
  GeminiServiceError,
  classifyGeminiError,
  generateCareerDiscovery,
  generateCareerRoadmap,
  generateDailyTasks,
  generateMentorReply,
} from "./server/gemini.ts";
import { createRateLimiter } from "./server/rateLimit.ts";
import type { CareerRoadmap, DailyTask } from "./shared/types.ts";
import { validateStudentProfile } from "./shared/validation.ts";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = "0.0.0.0";

const DEFAULT_RATE_LIMIT_WINDOW_MS = 60_000;
const DEFAULT_RATE_LIMIT_MAX_REQUESTS = 20;

function parsePositiveIntEnv(
  rawValue: string | undefined,
  fallback: number,
  min: number,
  max: number
): number {
  if (!rawValue || !rawValue.trim()) return fallback;
  const parsed = Number.parseInt(rawValue.trim(), 10);
  if (!Number.isFinite(parsed) || parsed < min) return fallback;
  return Math.min(parsed, max);
}

const RATE_LIMIT_WINDOW_MS = parsePositiveIntEnv(
  process.env.RATE_LIMIT_WINDOW_MS,
  DEFAULT_RATE_LIMIT_WINDOW_MS,
  1_000,
  3_600_000
);
const RATE_LIMIT_MAX_REQUESTS = parsePositiveIntEnv(
  process.env.RATE_LIMIT_MAX_REQUESTS,
  DEFAULT_RATE_LIMIT_MAX_REQUESTS,
  1,
  1_000
);

// Trust Cloud Run / reverse-proxy X-Forwarded-For headers for accurate client IP rate limiting
app.set("trust proxy", 1);
app.disable("x-powered-by");
app.use(express.json({ limit: "256kb" }));

const aiRateLimiter = createRateLimiter({
  windowMs: RATE_LIMIT_WINDOW_MS,
  maxRequests: RATE_LIMIT_MAX_REQUESTS,
  keyPrefix: "pathly-ai",
});

app.get("/api/health", (_req, res) => {
  res.json({
    ok: true,
    service: "PATHLY AI",
    aiConfigured: Boolean(
      process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== "MY_GEMINI_API_KEY"
    ),
  });
});

app.use("/api/career", aiRateLimiter);

app.post("/api/career/discover", async (req, res, next) => {
  try {
    const validation = validateStudentProfile(req.body?.profile ?? req.body);
    if (!validation.valid || !validation.profile) {
      res.status(400).json({
        error: "Invalid student profile.",
        details: validation.errors,
      });
      return;
    }

    const result = await generateCareerDiscovery(validation.profile);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

app.post("/api/career/roadmap", async (req, res, next) => {
  try {
    const validation = validateStudentProfile(req.body?.profile);
    const careerTitle =
      typeof req.body?.careerTitle === "string" ? req.body.careerTitle.trim().slice(0, 120) : "";

    if (!validation.valid || !validation.profile) {
      res.status(400).json({
        error: "Invalid student profile.",
        details: validation.errors,
      });
      return;
    }
    if (careerTitle.length < 2) {
      res.status(400).json({
        error: "Please select a valid career title.",
      });
      return;
    }

    const roadmap = await generateCareerRoadmap(validation.profile, careerTitle);
    res.json(roadmap);
  } catch (err) {
    next(err);
  }
});

app.post("/api/career/daily-tasks", async (req, res, next) => {
  try {
    const validation = validateStudentProfile(req.body?.profile);
    const careerTitle =
      typeof req.body?.careerTitle === "string" ? req.body.careerTitle.trim().slice(0, 120) : "";
    const dayNumberRaw = Number(req.body?.dayNumber);
    const dayNumber =
      Number.isFinite(dayNumberRaw) && dayNumberRaw >= 1 && dayNumberRaw <= 30
        ? Math.round(dayNumberRaw)
        : 1;
    const roadmap = (req.body?.roadmap ?? null) as CareerRoadmap | null;
    const previousTasks = Array.isArray(req.body?.previousTasks)
      ? (req.body.previousTasks.slice(0, 10) as DailyTask[])
      : [];

    if (!validation.valid || !validation.profile) {
      res.status(400).json({
        error: "Invalid student profile.",
        details: validation.errors,
      });
      return;
    }
    if (careerTitle.length < 2) {
      res.status(400).json({ error: "Career title is required." });
      return;
    }

    const result = await generateDailyTasks({
      profile: validation.profile,
      careerTitle,
      roadmap,
      dayNumber,
      previousTasks,
    });
    res.json(result);
  } catch (err) {
    next(err);
  }
});

app.post("/api/career/mentor", async (req, res) => {
  const validation = validateStudentProfile(req.body?.profile);
  const careerTitle =
    typeof req.body?.careerTitle === "string" ? req.body.careerTitle.trim().slice(0, 120) : "";
  const question =
    typeof req.body?.question === "string" ? req.body.question.trim().slice(0, 800) : "";
  const roadmap = (req.body?.roadmap ?? null) as CareerRoadmap | null;
  const dailyTasks = Array.isArray(req.body?.dailyTasks)
    ? (req.body.dailyTasks.slice(0, 10) as DailyTask[])
    : [];
  const history = Array.isArray(req.body?.history)
    ? req.body.history
        .slice(-8)
        .filter(
          (m: unknown): m is { role: "user" | "assistant"; content: string } =>
            Boolean(m) &&
            typeof m === "object" &&
            ((m as { role?: string }).role === "user" ||
              (m as { role?: string }).role === "assistant") &&
            typeof (m as { content?: unknown }).content === "string"
        )
    : [];

  if (!validation.valid || !validation.profile) {
    res.status(400).json({
      error: "Invalid student profile.",
      details: validation.errors,
    });
    return;
  }
  if (!question || question.length < 2) {
    res.status(400).json({ error: "Please enter a question for your AI career mentor." });
    return;
  }

  try {
    const result = await generateMentorReply({
      profile: validation.profile,
      careerTitle: careerTitle || validation.profile.careerGoal,
      roadmap,
      dailyTasks,
      question,
      history,
    });
    res.json(result);
  } catch (err) {
    if (err instanceof GeminiServiceError) {
      res.status(err.statusCode).json({ error: err.message });
      return;
    }
    const classified = classifyGeminiError(err);
    res.status(classified.statusCode).json({ error: classified.message });
  }
});

app.all("/api/*", (_req, res) => {
  res.status(404).json({ error: "API endpoint not found." });
});

app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  console.error("[PATHLY AI] Unhandled server error:", err);
  if (res.headersSent) return;
  res.status(500).json({ error: "Internal server error." });
});

async function startServer() {
  const distDir = path.resolve(__dirname, "dist");
  const distIndex = path.join(distDir, "index.html");
  const useViteDev =
    process.env.NODE_ENV !== "production" &&
    (process.env.npm_lifecycle_event === "dev" || !fs.existsSync(distIndex));

  if (useViteDev) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    if (!fs.existsSync(distIndex)) {
      throw new Error(
        `Production build not found at ${distIndex}. Run "npm run build" before starting in production mode.`
      );
    }
    app.use(express.static(distDir));
    // Express 4 SPA fallback route (compatible with express ^4.21.2)
    app.get("*", (_req, res) => {
      res.sendFile(distIndex);
    });
  }

  const server = app.listen(PORT, HOST, () => {
    console.log(`PATHLY AI server listening on http://${HOST}:${PORT}`);
  });

  const shutdown = (signal: string) => {
    console.log(`Received ${signal}, shutting down PATHLY AI server...`);
    server.close(() => {
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 5000).unref();
  };

  process.on("SIGTERM", () => shutdown("SIGTERM"));
  process.on("SIGINT", () => shutdown("SIGINT"));
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
