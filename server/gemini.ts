import { GoogleGenAI, ThinkingLevel, Type } from "@google/genai";
import { CAREER_DISCOVERY_DISCLAIMER } from "../shared/demoData.ts";
import type {
  CareerDiscoveryResponse,
  CareerRoadmap,
  DailyTask,
  DailyTasksResponse,
  MentorReplyResponse,
  StudentProfile,
} from "../shared/types.ts";
import {
  validateDailyTasksPayload,
  validateMentorPayload,
  validateRecommendationsPayload,
  validateRoadmapPayload,
} from "../shared/validation.ts";
import {
  buildFallbackDailyTasks,
  buildFallbackRecommendations,
  buildFallbackRoadmap,
} from "./fallbacks.ts";

const MODEL_NAME = "gemini-4-hydrogen";
const SECONDARY_MODEL_NAME = "gemini-3.1-flash-lite";

export class GeminiServiceError extends Error {
  statusCode: number;

  constructor(message: string, statusCode = 502) {
    super(message);
    this.name = "GeminiServiceError";
    this.statusCode = statusCode;
  }
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

function parseJsonSafe(rawText: string | undefined): unknown {
  const trimmed = (rawText ?? "").trim();
  if (!trimmed) {
    throw new Error("Empty response returned by Gemini");
  }
  const stripped = trimmed
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
  return JSON.parse(stripped);
}

function getErrorStatusCode(error: unknown): number | undefined {
  if (!error || typeof error !== "object") return undefined;
  const candidate = (error as { status?: unknown; code?: unknown }).status ??
    (error as { code?: unknown }).code;
  return typeof candidate === "number" ? candidate : undefined;
}

function isFailoverEligibleError(error: unknown): boolean {
  const statusCode = getErrorStatusCode(error);
  if (statusCode === 429 || statusCode === 502 || statusCode === 503 || statusCode === 504) {
    return true;
  }
  if (!(error instanceof Error)) return false;
  const msg = error.message;
  return (
    msg.includes("429") ||
    msg.includes("RESOURCE_EXHAUSTED") ||
    msg.includes("503") ||
    msg.includes("502") ||
    msg.includes("504") ||
    msg.includes("UNAVAILABLE") ||
    msg.toLowerCase().includes("high demand") ||
    msg.toLowerCase().includes("overloaded")
  );
}

function isNonRetryableError(error: unknown): boolean {
  const statusCode = getErrorStatusCode(error);
  if (statusCode && [400, 401, 403, 404, 429, 503].includes(statusCode)) {
    return true;
  }
  if (!(error instanceof Error)) return false;
  const msg = error.message;
  return (
    msg.includes("400") ||
    msg.includes("401") ||
    msg.includes("403") ||
    msg.includes("404") ||
    msg.includes("429") ||
    msg.includes("503") ||
    msg.includes("API_KEY") ||
    msg.includes("PERMISSION_DENIED") ||
    msg.includes("RESOURCE_EXHAUSTED") ||
    msg.includes("UNAVAILABLE")
  );
}

async function withRetry<T>(fn: () => Promise<T>, maxRetries = 1): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      if (attempt < maxRetries && !isNonRetryableError(error)) {
        await new Promise((resolve) => setTimeout(resolve, 500 * (attempt + 1)));
      } else {
        break;
      }
    }
  }
  throw lastError;
}

async function generateWithLiveModelFallback(
  ai: GoogleGenAI,
  contents: string,
  config: {
    systemInstruction: string;
    responseMimeType: string;
    responseSchema: Record<string, unknown>;
  }
) {
  try {
    return await withRetry(() =>
      ai.models.generateContent({
        model: MODEL_NAME,
        contents,
        config: {
          ...config,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      })
    );
  } catch (primaryErr) {
    if (!isFailoverEligibleError(primaryErr)) {
      throw primaryErr;
    }
    return await ai.models.generateContent({
      model: SECONDARY_MODEL_NAME,
      contents,
      config: {
        ...config,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      },
    });
  }
}

function extractEmbeddedErrorDetails(rawMessage: string): {
  code?: number;
  status?: string;
  cleanMessage?: string;
} {
  const jsonStart = rawMessage.indexOf("{");
  const jsonEnd = rawMessage.lastIndexOf("}");
  if (jsonStart !== -1 && jsonEnd > jsonStart) {
    try {
      const parsed = JSON.parse(rawMessage.slice(jsonStart, jsonEnd + 1)) as {
        error?: { code?: number; status?: string; message?: string };
        code?: number;
        status?: string;
        message?: string;
      };
      const errObj = parsed.error ?? parsed;
      return {
        code: typeof errObj.code === "number" ? errObj.code : undefined,
        status: typeof errObj.status === "string" ? errObj.status : undefined,
        cleanMessage: typeof errObj.message === "string" ? errObj.message.trim() : undefined,
      };
    } catch {
      // Ignore malformed JSON substrings
    }
  }
  return {};
}

export function classifyGeminiError(err: unknown): { statusCode: number; message: string } {
  if (err instanceof Error) {
    const msg = err.message;
    const extracted = extractEmbeddedErrorDetails(msg);
    const code = extracted.code;
    const status = extracted.status ?? "";

    if (
      code === 401 ||
      code === 403 ||
      status === "PERMISSION_DENIED" ||
      status === "UNAUTHENTICATED" ||
      msg.includes("API_KEY") ||
      msg.includes("403") ||
      msg.includes("401") ||
      msg.includes("PERMISSION_DENIED")
    ) {
      return {
        statusCode: 403,
        message:
          "Gemini API authentication failed. Please verify GEMINI_API_KEY in Settings > Secrets.",
      };
    }

    if (
      code === 429 ||
      status === "RESOURCE_EXHAUSTED" ||
      msg.includes("429") ||
      msg.includes("RESOURCE_EXHAUSTED")
    ) {
      const retryMatch = msg.match(/retry in\s+([0-9.]+s)/i);
      const retryHint = retryMatch ? ` Please retry in ${retryMatch[1]}.` : " Please wait a moment and try again.";
      return {
        statusCode: 429,
        message: `Gemini API rate limit or quota reached.${retryHint}`,
      };
    }

    if (
      code === 503 ||
      code === 502 ||
      code === 504 ||
      status === "UNAVAILABLE" ||
      msg.includes("503") ||
      msg.includes("UNAVAILABLE") ||
      msg.toLowerCase().includes("high demand") ||
      msg.toLowerCase().includes("overloaded")
    ) {
      return {
        statusCode: 503,
        message:
          "Gemini AI models are temporarily busy due to high demand. Please retry in a few moments.",
      };
    }

    if (code === 404 || status === "NOT_FOUND" || msg.includes("404") || msg.includes("NOT_FOUND")) {
      return {
        statusCode: 502,
        message: "The configured Gemini model could not be reached right now. Please try again shortly.",
      };
    }

    if (
      msg.toLowerCase().includes("fetch failed") ||
      msg.toLowerCase().includes("timeout") ||
      msg.includes("ETIMEDOUT") ||
      msg.includes("ECONNRESET")
    ) {
      return {
        statusCode: 504,
        message: "Connection to Gemini AI timed out. Please check your connection and try again.",
      };
    }

    if (msg.includes("Invalid") || msg.includes("Empty response") || err instanceof SyntaxError) {
      return {
        statusCode: 502,
        message: "Gemini returned an unexpected response format. Please retry.",
      };
    }

    return {
      statusCode: 502,
      message: "Live Gemini AI request could not be completed right now. Please try again.",
    };
  }

  return {
    statusCode: 502,
    message: "AI service is temporarily unavailable. Please try again.",
  };
}

function describeError(err: unknown): string {
  return classifyGeminiError(err).message;
}

export async function generateCareerDiscovery(
  profile: StudentProfile
): Promise<CareerDiscoveryResponse> {
  const ai = getGeminiClient();
  if (!ai) {
    return {
      recommendations: buildFallbackRecommendations(profile),
      disclaimer: CAREER_DISCOVERY_DISCLAIMER,
      source: "fallback",
      fallbackReason: "GEMINI_API_KEY is not configured on the server; showing offline starter paths.",
    };
  }

  const prompt = `Analyze this student profile and recommend exactly 3 realistic, well-differentiated career paths suited to their background, especially within the Indian academic and early-career context.

Student Profile:
- Name: ${profile.name}
- Education Stage: ${profile.educationLevel}
- Branch / Stream: ${profile.branch}
- Current Skill Level: ${profile.skillLevel}
- Interests: ${profile.interests.join(", ")}
- Current Skills: ${profile.currentSkills.join(", ") || "None listed yet"}
- Career Goal: ${profile.careerGoal}
- Daily Study Time Available: ${profile.dailyHours} hours/day

Rules:
- Be encouraging, practical, and honest. Do not claim guaranteed aptitude or guaranteed job outcomes.
- Distinguish skills they already have vs. concrete skills they need to build next.
- Keep firstMilestone achievable within 7 days.`;

  try {
    const response = await generateWithLiveModelFallback(ai, prompt, {
      systemInstruction:
        "You are PATHLY AI, an empathetic, practical career guidance advisor for students (Class 10, Intermediate, and early college in India). Output valid JSON strictly matching the schema.",
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          recommendations: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                matchSummary: { type: Type.STRING },
                whyItFits: { type: Type.STRING },
                requiredSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
                skillsYouHave: { type: Type.ARRAY, items: { type: Type.STRING } },
                skillsToBuild: { type: Type.ARRAY, items: { type: Type.STRING } },
                firstMilestone: { type: Type.STRING },
                growthOutlook: { type: Type.STRING },
              },
              required: [
                "title",
                "matchSummary",
                "whyItFits",
                "requiredSkills",
                "skillsYouHave",
                "skillsToBuild",
                "firstMilestone",
                "growthOutlook",
              ],
            },
          },
        },
        required: ["recommendations"],
      },
    });

    const parsed = parseJsonSafe(response.text);
    const validated = validateRecommendationsPayload(parsed);
    if (!validated) {
      throw new Error("Invalid recommendation structure returned by model");
    }

    return {
      recommendations: validated,
      disclaimer: CAREER_DISCOVERY_DISCLAIMER,
      source: "gemini",
    };
  } catch (error) {
    console.error("[PATHLY AI] Career discovery error:", error);
    return {
      recommendations: buildFallbackRecommendations(profile),
      disclaimer: CAREER_DISCOVERY_DISCLAIMER,
      source: "fallback",
      fallbackReason: describeError(error),
    };
  }
}

export async function generateCareerRoadmap(
  profile: StudentProfile,
  careerTitle: string
): Promise<CareerRoadmap> {
  const ai = getGeminiClient();
  if (!ai) {
    return buildFallbackRoadmap(profile, careerTitle);
  }

  const prompt = `Create a personalized 4-week (30-day) learning and building roadmap for this student pursuing "${careerTitle}".

Student Profile:
- Education: ${profile.educationLevel} (${profile.branch})
- Skill Level: ${profile.skillLevel}
- Current Skills: ${profile.currentSkills.join(", ") || "Starting fresh"}
- Interests: ${profile.interests.join(", ")}
- Career Goal: ${profile.careerGoal}
- Daily Study Budget: ${profile.dailyHours} hours/day (${Math.round(profile.dailyHours * 60)} minutes/day)

Requirements:
- Structure exactly 4 weeks (Week 1 to Week 4) with progressive difficulty appropriate for a ${profile.skillLevel}.
- Each week must have 3 concrete, checkable milestones, 2 reputable resource recommendations (name real platforms like Python.org, Kaggle Learn, MDN, NPTEL, CS50, Scikit-Learn Docs, fast.ai—do NOT invent fake URLs), and 1 hands-on mini-project with a clear deliverable.
- Scope workload realistically to ${profile.dailyHours} hours/day.`;

  try {
    const response = await generateWithLiveModelFallback(ai, prompt, {
      systemInstruction:
        "You are PATHLY AI, a curriculum architect creating practical 30-day student roadmaps. Never invent URLs or unrealistic daily workloads. Return valid JSON matching the schema.",
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          careerTitle: { type: Type.STRING },
          overview: { type: Type.STRING },
          weeks: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                theme: { type: Type.STRING },
                goal: { type: Type.STRING },
                milestones: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                resources: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      title: { type: Type.STRING },
                      type: { type: Type.STRING },
                      provider: { type: Type.STRING },
                      estimatedMinutes: { type: Type.INTEGER },
                    },
                    required: ["title", "type", "provider", "estimatedMinutes"],
                  },
                },
                project: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    description: { type: Type.STRING },
                    deliverable: { type: Type.STRING },
                  },
                  required: ["title", "description", "deliverable"],
                },
              },
              required: ["title", "theme", "goal", "milestones", "resources", "project"],
            },
          },
        },
        required: ["careerTitle", "overview", "weeks"],
      },
    });

    const parsed = parseJsonSafe(response.text);
    const validated = validateRoadmapPayload(parsed, careerTitle, profile.dailyHours);
    if (!validated) {
      throw new Error("Invalid roadmap structure returned by model");
    }
    return validated;
  } catch (error) {
    console.error("[PATHLY AI] Roadmap generation error:", error);
    const fallback = buildFallbackRoadmap(profile, careerTitle);
    fallback.fallbackReason = describeError(error);
    return fallback;
  }
}

export async function generateDailyTasks(params: {
  profile: StudentProfile;
  careerTitle: string;
  roadmap: CareerRoadmap | null;
  dayNumber: number;
  previousTasks: DailyTask[];
}): Promise<DailyTasksResponse> {
  const { profile, careerTitle, roadmap, dayNumber, previousTasks } = params;
  const ai = getGeminiClient();
  if (!ai) {
    const fb = buildFallbackDailyTasks(profile, careerTitle, dayNumber);
    return {
      dayLabel: `Day ${dayNumber} of 30`,
      focusTheme: fb.focusTheme,
      tasks: fb.tasks,
      source: "fallback",
      fallbackReason: "GEMINI_API_KEY is not configured; showing structured offline tasks.",
    };
  }

  const activeWeekIndex = Math.min(3, Math.floor((Math.max(1, dayNumber) - 1) / 7));
  const activeWeek = roadmap?.weeks[activeWeekIndex];
  const pendingMilestones =
    activeWeek?.milestones.filter((m) => !m.completed).map((m) => m.title) ?? [];
  const completedTasks = previousTasks.filter((t) => t.completed).map((t) => t.title);

  const prompt = `Generate exactly 3 achievable daily tasks for Day ${dayNumber} of 30.

Student Context:
- Name: ${profile.name} (${profile.educationLevel}, ${profile.branch}, ${profile.skillLevel})
- Chosen Career: ${careerTitle}
- Total Daily Time Budget: ${Math.round(profile.dailyHours * 60)} minutes (sum of the 3 tasks should roughly match this!)
- Active Roadmap Week: ${activeWeek ? `Week ${activeWeek.weekNumber}: ${activeWeek.title} (${activeWeek.goal})` : "General Foundations"}
- Pending Milestones This Week: ${pendingMilestones.join("; ") || "Begin week milestones"}
- Previously Completed Tasks: ${completedTasks.join("; ") || "Starting today"}

Requirements:
- Return exactly 3 tasks: mix of Learn, Build, Practice, or Reflect.
- Each task must be specific, actionable in one sitting, and calibrated to ${profile.skillLevel}.`;

  try {
    const response = await generateWithLiveModelFallback(ai, prompt, {
      systemInstruction:
        "You are PATHLY AI, a daily study coach. Create exactly 3 realistic, high-clarity tasks whose durations fit the student's daily study budget. Output valid JSON.",
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          focusTheme: { type: Type.STRING },
          tasks: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                description: { type: Type.STRING },
                durationMinutes: { type: Type.INTEGER },
                category: { type: Type.STRING },
              },
              required: ["title", "description", "durationMinutes", "category"],
            },
          },
        },
        required: ["focusTheme", "tasks"],
      },
    });

    const parsed = parseJsonSafe(response.text);
    const validated = validateDailyTasksPayload(parsed);
    if (!validated) {
      throw new Error("Invalid daily tasks structure returned by model");
    }

    return {
      dayLabel: `Day ${dayNumber} of 30`,
      focusTheme: validated.focusTheme,
      tasks: validated.tasks,
      source: "gemini",
    };
  } catch (error) {
    console.error("[PATHLY AI] Daily tasks error:", error);
    const fb = buildFallbackDailyTasks(profile, careerTitle, dayNumber);
    return {
      dayLabel: `Day ${dayNumber} of 30`,
      focusTheme: fb.focusTheme,
      tasks: fb.tasks,
      source: "fallback",
      fallbackReason: describeError(error),
    };
  }
}

export async function generateMentorReply(params: {
  profile: StudentProfile;
  careerTitle: string;
  roadmap: CareerRoadmap | null;
  dailyTasks: DailyTask[];
  question: string;
  history: { role: "user" | "assistant"; content: string }[];
}): Promise<MentorReplyResponse> {
  const { profile, careerTitle, roadmap, dailyTasks, question, history } = params;

  const totalMilestones = roadmap
    ? roadmap.weeks.reduce((acc, w) => acc + w.milestones.length, 0)
    : 0;
  const completedMilestones = roadmap
    ? roadmap.weeks.reduce(
        (acc, w) => acc + w.milestones.filter((m) => m.completed).length,
        0
      )
    : 0;

  const ai = getGeminiClient();
  if (!ai) {
    throw new GeminiServiceError(
      "GEMINI_API_KEY is not configured on the server. Add it in Settings > Secrets to use the live AI Mentor.",
      503
    );
  }

  const roadmapSummary = roadmap
    ? roadmap.weeks
        .map((w) => {
          const done = w.milestones.filter((m) => m.completed).length;
          return `Week ${w.weekNumber} (${w.title}): ${done}/${w.milestones.length} milestones done | Project: ${w.project.title}`;
        })
        .join("\n")
    : "No roadmap generated yet.";

  const tasksSummary =
    dailyTasks.length > 0
      ? dailyTasks
          .map((t) => `- [${t.completed ? "DONE" : "TODO"}] ${t.title} (${t.durationMinutes}m)`)
          .join("\n")
      : "No daily tasks generated yet.";

  const recentHistory = history
    .slice(-6)
    .map((m) => `${m.role === "user" ? "Student" : "Mentor"}: ${m.content}`)
    .join("\n");

  const prompt = `Context about this student:
- Name: ${profile.name}
- Education: ${profile.educationLevel} in ${profile.branch}
- Skill Level: ${profile.skillLevel}
- Current Skills: ${profile.currentSkills.join(", ") || "None"}
- Interests: ${profile.interests.join(", ")}
- Daily Study Budget: ${profile.dailyHours} hrs/day
- Career Goal: ${profile.careerGoal}
- Chosen Career Path: ${careerTitle}
- Roadmap Progress (${completedMilestones}/${totalMilestones} milestones completed):
${roadmapSummary}
- Today's Action Planner:
${tasksSummary}

Recent Conversation:
${recentHistory || "First question in this session."}

Student's New Question:
${question}

Respond concisely (under 220 words), warmly, and concretely using their exact current roadmap, completed tasks, and daily time budget. Use clear bullet points where helpful. Never invent external hackathon deadlines or URLs.`;

  try {
    const response = await generateWithLiveModelFallback(ai, prompt, {
      systemInstruction:
        "You are PATHLY AI Mentor, a context-aware personal career coach for students. Always ground advice in the student's actual saved profile, chosen career, roadmap progress, and daily time budget. Return valid JSON.",
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          reply: { type: Type.STRING },
          suggestedFollowUps: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
        },
        required: ["reply", "suggestedFollowUps"],
      },
    });

    const parsed = parseJsonSafe(response.text);
    const validated = validateMentorPayload(parsed);
    if (!validated) {
      throw new Error("Invalid mentor reply structure returned by model");
    }
    return {
      ...validated,
      source: "gemini",
    };
  } catch (error) {
    console.error("[PATHLY AI] Mentor error:", error);
    const classified = classifyGeminiError(error);
    throw new GeminiServiceError(classified.message, classified.statusCode);
  }
}
