import assert from "node:assert/strict";
import test from "node:test";
import {
  buildFallbackDailyTasks,
  buildFallbackRecommendations,
  buildFallbackRoadmap,
} from "../server/fallbacks.ts";
import { classifyGeminiError } from "../server/gemini.ts";
import { createRateLimiter } from "../server/rateLimit.ts";
import { createDemoState, DEMO_PROFILE, SAMPLE_OPPORTUNITIES } from "../shared/demoData.ts";
import {
  validateDailyTasksPayload,
  validateMentorPayload,
  validateRecommendationsPayload,
  validateRoadmapPayload,
  validateStudentProfile,
} from "../shared/validation.ts";

test("validateStudentProfile accepts valid demo profile and normalizes fields", () => {
  const result = validateStudentProfile(DEMO_PROFILE);
  assert.equal(result.valid, true);
  assert.ok(result.profile);
  assert.equal(result.profile.name, "Ananya Sharma");
  assert.equal(result.profile.dailyHours, 2);
});

test("validateStudentProfile rejects missing interests, short name, and out-of-range hours", () => {
  const result = validateStudentProfile({
    name: "A",
    educationLevel: "Class 10",
    branch: "Science",
    skillLevel: "Beginner",
    interests: [],
    currentSkills: [],
    careerGoal: "Learn",
    dailyHours: 25,
  });

  assert.equal(result.valid, false);
  assert.ok(result.errors.name);
  assert.ok(result.errors.interests);
  assert.ok(result.errors.dailyHours);
});

test("validateRecommendationsPayload validates 3 career paths", () => {
  const recs = buildFallbackRecommendations(DEMO_PROFILE);
  const validated = validateRecommendationsPayload({ recommendations: recs });
  assert.ok(validated);
  assert.equal(validated.length, 3);
  assert.ok(validated[0].id.length > 0);
});

test("validateRecommendationsPayload rejects fewer than 3 recommendations", () => {
  const recs = buildFallbackRecommendations(DEMO_PROFILE).slice(0, 2);
  const validated = validateRecommendationsPayload({ recommendations: recs });
  assert.equal(validated, null);
});

test("validateRoadmapPayload validates 4-week roadmap structure", () => {
  const fallback = buildFallbackRoadmap(DEMO_PROFILE, "AI / Machine Learning Engineer");
  const validated = validateRoadmapPayload(fallback, "AI / Machine Learning Engineer", 2);
  assert.ok(validated);
  assert.equal(validated.weeks.length, 4);
  assert.equal(validated.dailyCommitmentMinutes, 120);
});

test("validateDailyTasksPayload validates 3 daily tasks", () => {
  const fallback = buildFallbackDailyTasks(DEMO_PROFILE, "AI / Machine Learning Engineer", 1);
  const validated = validateDailyTasksPayload(fallback);
  assert.ok(validated);
  assert.equal(validated.tasks.length, 3);
});

test("validateMentorPayload rejects empty reply and accepts valid output", () => {
  assert.equal(validateMentorPayload({ reply: "   " }), null);
  const valid = validateMentorPayload({
    reply: "Focus on NumPy slicing for 45 minutes first.",
    suggestedFollowUps: ["How do I test my script?"],
  });
  assert.ok(valid);
  assert.equal(valid.suggestedFollowUps.length, 1);
});

test("Demo journey uses explicit demo source labels and sample opportunities", () => {
  const demo = createDemoState();
  assert.ok(demo.profile);
  assert.equal(demo.isDemoMode, true);
  assert.equal(demo.discoverySource, "demo");
  assert.equal(demo.dailySource, "demo");
  assert.equal(demo.roadmap?.source, "demo");
  assert.equal(demo.mentorMessages[0]?.source, "demo");
  assert.deepEqual(demo.completedDayNumbers, [1, 2]);
  assert.equal(demo.completedDaysCount, 2);
  assert.equal(demo.recommendations.length, 3);
  assert.equal(demo.roadmap?.weeks.length, 4);
  assert.equal(demo.dailyTasks.length, 3);
  assert.ok(SAMPLE_OPPORTUNITIES.length >= 5);
});

test("classifyGeminiError sanitizes raw JSON 503, 429, and 403 API errors", () => {
  const err503 = new Error(
    'ApiError: {"error":{"code":503,"message":"This model is currently experiencing high demand.","status":"UNAVAILABLE"}}'
  );
  const res503 = classifyGeminiError(err503);
  assert.equal(res503.statusCode, 503);
  assert.equal(res503.message.includes("{"), false);
  assert.match(res503.message, /high demand/i);

  const err429 = new Error(
    '{"error":{"code":429,"message":"Quota exceeded. Please retry in 14.5s.","status":"RESOURCE_EXHAUSTED"}}'
  );
  const res429 = classifyGeminiError(err429);
  assert.equal(res429.statusCode, 429);
  assert.equal(res429.message.includes("{"), false);
  assert.match(res429.message, /14\.5s/);

  const err403 = new Error('{"error":{"code":403,"status":"PERMISSION_DENIED"}}');
  const res403 = classifyGeminiError(err403);
  assert.equal(res403.statusCode, 403);
  assert.equal(res403.message.includes("{"), false);
  assert.match(res403.message, /authentication/i);
});

test("createRateLimiter allows requests under limit and returns 429 when exceeded", () => {
  const limiter = createRateLimiter({ windowMs: 10_000, maxRequests: 2, keyPrefix: "test" });

  const makeRes = () => {
    const headers: Record<string, string> = {};
    let statusCode = 200;
    let body: unknown = null;
    return {
      headers,
      get statusCode() {
        return statusCode;
      },
      get body() {
        return body;
      },
      setHeader(name: string, val: string) {
        headers[name] = val;
      },
      status(code: number) {
        statusCode = code;
        return this;
      },
      json(payload: unknown) {
        body = payload;
        return this;
      },
    };
  };

  const req = { ip: "10.0.0.1", socket: { remoteAddress: "10.0.0.1" } };

  let nextCalls = 0;
  const res1 = makeRes();
  limiter(req as never, res1 as never, () => {
    nextCalls += 1;
  });
  assert.equal(nextCalls, 1);
  assert.equal(res1.headers["RateLimit-Remaining"], "1");

  const res2 = makeRes();
  limiter(req as never, res2 as never, () => {
    nextCalls += 1;
  });
  assert.equal(nextCalls, 2);
  assert.equal(res2.headers["RateLimit-Remaining"], "0");

  const res3 = makeRes();
  limiter(req as never, res3 as never, () => {
    nextCalls += 1;
  });
  assert.equal(nextCalls, 2);
  assert.equal(res3.statusCode, 429);
  assert.ok(res3.headers["Retry-After"]);
});
