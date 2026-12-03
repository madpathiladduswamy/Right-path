import type {
  CareerRecommendation,
  CareerRoadmap,
  DailyTask,
  EducationLevel,
  MentorReplyResponse,
  RoadmapResource,
  RoadmapWeek,
  SkillLevel,
  StudentProfile,
} from "./types.ts";

export const EDUCATION_LEVELS: readonly EducationLevel[] = [
  "Class 10",
  "Intermediate (11-12)",
  "1st Year Engineering / College",
  "2nd-4th Year College",
  "Graduate / Self-Taught",
] as const;

export const SKILL_LEVELS: readonly SkillLevel[] = [
  "Beginner",
  "Intermediate",
  "Advanced",
] as const;

function sanitizeString(value: unknown, maxLength = 300): string {
  if (typeof value !== "string") return "";
  return value.replace(/\s+/g, " ").trim().slice(0, maxLength);
}

function sanitizeStringArray(value: unknown, maxItems = 12, maxItemLength = 80): string[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  const result: string[] = [];
  for (const item of value) {
    const cleaned = sanitizeString(item, maxItemLength);
    if (cleaned && !seen.has(cleaned.toLowerCase())) {
      seen.add(cleaned.toLowerCase());
      result.push(cleaned);
    }
    if (result.length >= maxItems) break;
  }
  return result;
}

export interface ProfileValidationResult {
  valid: boolean;
  errors: Record<string, string>;
  profile?: StudentProfile;
}

export function validateStudentProfile(input: unknown): ProfileValidationResult {
  const errors: Record<string, string> = {};
  if (!input || typeof input !== "object") {
    return { valid: false, errors: { form: "Profile payload must be an object." } };
  }

  const raw = input as Record<string, unknown>;
  const name = sanitizeString(raw.name, 60);
  const educationLevel = raw.educationLevel as EducationLevel;
  const branch = sanitizeString(raw.branch, 80);
  const skillLevel = raw.skillLevel as SkillLevel;
  const interests = sanitizeStringArray(raw.interests, 10, 50);
  const currentSkills = sanitizeStringArray(raw.currentSkills, 15, 50);
  const careerGoal = sanitizeString(raw.careerGoal, 300);
  const dailyHoursNum = Number(raw.dailyHours);

  if (name.length < 2) {
    errors.name = "Please enter your name (at least 2 characters).";
  }
  if (!EDUCATION_LEVELS.includes(educationLevel)) {
    errors.educationLevel = "Please select your current education stage.";
  }
  if (branch.length < 2) {
    errors.branch = "Please enter your branch, stream, or subject focus.";
  }
  if (!SKILL_LEVELS.includes(skillLevel)) {
    errors.skillLevel = "Please select your current skill level.";
  }
  if (interests.length === 0) {
    errors.interests = "Add at least one area of interest.";
  }
  if (careerGoal.length < 5) {
    errors.careerGoal = "Describe your career goal in at least 5 characters.";
  }
  if (!Number.isFinite(dailyHoursNum) || dailyHoursNum < 0.5 || dailyHoursNum > 10) {
    errors.dailyHours = "Daily study time must be between 0.5 and 10 hours.";
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    errors: {},
    profile: {
      name,
      educationLevel,
      branch,
      skillLevel,
      interests,
      currentSkills,
      careerGoal,
      dailyHours: Math.round(dailyHoursNum * 2) / 2,
    },
  };
}

export function validateRecommendationsPayload(raw: unknown): CareerRecommendation[] | null {
  if (!raw || typeof raw !== "object") return null;
  const obj = raw as Record<string, unknown>;
  const list = Array.isArray(obj.recommendations) ? obj.recommendations : null;
  if (!list || list.length < 3) return null;

  const validated: CareerRecommendation[] = [];
  for (let i = 0; i < 3; i++) {
    const item = list[i];
    if (!item || typeof item !== "object") return null;
    const rec = item as Record<string, unknown>;
    const title = sanitizeString(rec.title, 100);
    const matchSummary = sanitizeString(rec.matchSummary, 220);
    const whyItFits = sanitizeString(rec.whyItFits, 500);
    const requiredSkills = sanitizeStringArray(rec.requiredSkills, 8, 50);
    const skillsYouHave = sanitizeStringArray(rec.skillsYouHave, 8, 50);
    const skillsToBuild = sanitizeStringArray(rec.skillsToBuild, 8, 50);
    const firstMilestone = sanitizeString(rec.firstMilestone, 200);
    const growthOutlook = sanitizeString(rec.growthOutlook, 260);

    if (!title || !whyItFits || requiredSkills.length === 0 || !firstMilestone) {
      return null;
    }

    const slug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

    validated.push({
      id: `${slug || "career"}-${i + 1}`,
      title,
      matchSummary: matchSummary || `Strong alignment with ${title}`,
      whyItFits,
      requiredSkills,
      skillsYouHave,
      skillsToBuild: skillsToBuild.length > 0 ? skillsToBuild : requiredSkills,
      firstMilestone,
      growthOutlook: growthOutlook || "Growing demand across software, product, and applied research teams.",
    });
  }

  return validated;
}

const VALID_RESOURCE_TYPES: readonly RoadmapResource["type"][] = [
  "Course",
  "Documentation",
  "Practice",
  "Video",
  "Article",
] as const;

export function validateRoadmapPayload(
  raw: unknown,
  careerTitle: string,
  dailyHours: number
): CareerRoadmap | null {
  if (!raw || typeof raw !== "object") return null;
  const obj = raw as Record<string, unknown>;
  const overview = sanitizeString(obj.overview, 500);
  const rawWeeks = Array.isArray(obj.weeks) ? obj.weeks : null;
  if (!overview || !rawWeeks || rawWeeks.length < 4) return null;

  const weeks: RoadmapWeek[] = [];
  for (let i = 0; i < 4; i++) {
    const w = rawWeeks[i];
    if (!w || typeof w !== "object") return null;
    const weekObj = w as Record<string, unknown>;
    const title = sanitizeString(weekObj.title, 120);
    const theme = sanitizeString(weekObj.theme, 120);
    const goal = sanitizeString(weekObj.goal, 280);
    const rawMilestones = Array.isArray(weekObj.milestones) ? weekObj.milestones : [];
    const rawResources = Array.isArray(weekObj.resources) ? weekObj.resources : [];
    const rawProject =
      weekObj.project && typeof weekObj.project === "object"
        ? (weekObj.project as Record<string, unknown>)
        : null;

    const milestones = rawMilestones
      .slice(0, 5)
      .map((m, idx) => {
        const text =
          typeof m === "string"
            ? sanitizeString(m, 160)
            : m && typeof m === "object"
              ? sanitizeString((m as Record<string, unknown>).title, 160)
              : "";
        return text
          ? {
              id: `w${i + 1}-m${idx + 1}`,
              title: text,
              completed: false,
            }
          : null;
      })
      .filter((x): x is { id: string; title: string; completed: boolean } => x !== null);

    const resources: RoadmapResource[] = rawResources
      .slice(0, 4)
      .map((r) => {
        if (!r || typeof r !== "object") return null;
        const rObj = r as Record<string, unknown>;
        const rTitle = sanitizeString(rObj.title, 120);
        const provider = sanitizeString(rObj.provider, 80);
        const rawType = sanitizeString(rObj.type, 30) as RoadmapResource["type"];
        const type = VALID_RESOURCE_TYPES.includes(rawType) ? rawType : "Course";
        const mins = Number(rObj.estimatedMinutes);
        if (!rTitle) return null;
        return {
          title: rTitle,
          type,
          provider: provider || "Official Docs",
          estimatedMinutes: Number.isFinite(mins) && mins >= 10 && mins <= 600 ? Math.round(mins) : 60,
        };
      })
      .filter((x): x is RoadmapResource => x !== null);

    const projectTitle = rawProject ? sanitizeString(rawProject.title, 120) : "";
    const projectDesc = rawProject ? sanitizeString(rawProject.description, 320) : "";
    const projectDeliverable = rawProject ? sanitizeString(rawProject.deliverable, 200) : "";

    if (!title || !goal || milestones.length < 2 || !projectTitle || !projectDesc) {
      return null;
    }

    weeks.push({
      weekNumber: i + 1,
      title,
      theme: theme || title,
      goal,
      milestones,
      resources:
        resources.length > 0
          ? resources
          : [
              {
                title: `${title} Guided Practice`,
                type: "Documentation",
                provider: "Official Documentation",
                estimatedMinutes: 60,
              },
            ],
      project: {
        title: projectTitle,
        description: projectDesc,
        deliverable: projectDeliverable || "Working code repository and short README summary",
      },
    });
  }

  return {
    careerTitle: sanitizeString(obj.careerTitle, 100) || careerTitle,
    overview,
    dailyCommitmentMinutes: Math.round(dailyHours * 60),
    weeks,
    generatedAt: new Date().toISOString(),
    source: "gemini",
  };
}

const VALID_TASK_CATEGORIES: readonly DailyTask["category"][] = [
  "Learn",
  "Build",
  "Practice",
  "Reflect",
] as const;

export function validateDailyTasksPayload(
  raw: unknown
): { focusTheme: string; tasks: DailyTask[] } | null {
  if (!raw || typeof raw !== "object") return null;
  const obj = raw as Record<string, unknown>;
  const focusTheme = sanitizeString(obj.focusTheme, 120) || "Focused Daily Momentum";
  const rawTasks = Array.isArray(obj.tasks) ? obj.tasks : null;
  if (!rawTasks || rawTasks.length < 3) return null;

  const tasks: DailyTask[] = [];
  for (let i = 0; i < 3; i++) {
    const t = rawTasks[i];
    if (!t || typeof t !== "object") return null;
    const tObj = t as Record<string, unknown>;
    const title = sanitizeString(tObj.title, 120);
    const description = sanitizeString(tObj.description, 280);
    const rawCat = sanitizeString(tObj.category, 20) as DailyTask["category"];
    const category = VALID_TASK_CATEGORIES.includes(rawCat) ? rawCat : "Learn";
    const mins = Number(tObj.durationMinutes);
    if (!title || !description) return null;

    tasks.push({
      id: `task-${Date.now()}-${i + 1}`,
      title,
      description,
      durationMinutes: Number.isFinite(mins) && mins >= 10 && mins <= 240 ? Math.round(mins) : 40,
      category,
      completed: false,
    });
  }

  return { focusTheme, tasks };
}

export function validateMentorPayload(raw: unknown): Omit<MentorReplyResponse, "source"> | null {
  if (!raw || typeof raw !== "object") return null;
  const obj = raw as Record<string, unknown>;
  const reply = typeof obj.reply === "string" ? obj.reply.trim().slice(0, 2500) : "";
  if (!reply) return null;
  const suggestedFollowUps = sanitizeStringArray(obj.suggestedFollowUps, 3, 90);
  return {
    reply,
    suggestedFollowUps:
      suggestedFollowUps.length > 0
        ? suggestedFollowUps
        : [
            "Break down today's first task into smaller steps",
            "How should I document this week's project?",
            "What skill should I prioritize next?",
          ],
  };
}
