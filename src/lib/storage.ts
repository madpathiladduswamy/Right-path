import { createDemoState } from "../../shared/demoData.ts";
import type { CareerOSState } from "../../shared/types.ts";

const STORAGE_KEY = "pathly_ai_career_os_v1";

export function createEmptyState(): CareerOSState {
  return {
    profile: null,
    recommendations: [],
    selectedCareerId: null,
    roadmap: null,
    dailyTasks: [],
    dailyDayNumber: 1,
    dailyFocusTheme: "",
    completedDaysCount: 0,
    completedDayNumbers: [],
    savedOpportunityIds: [],
    mentorMessages: [],
    isDemoMode: false,
    lastUpdatedAt: new Date().toISOString(),
  };
}

export function loadCareerOSState(): CareerOSState {
  if (typeof window === "undefined") {
    return createEmptyState();
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return createEmptyState();
    }
    const parsed = JSON.parse(raw) as Partial<CareerOSState>;
    if (!parsed || typeof parsed !== "object") {
      return createEmptyState();
    }
    const validDayNumbers = Array.isArray(parsed.completedDayNumbers)
      ? Array.from(
          new Set(
            parsed.completedDayNumbers.filter(
              (n): n is number =>
                typeof n === "number" && Number.isInteger(n) && n >= 1 && n <= 30
            )
          )
        ).sort((a, b) => a - b)
      : typeof parsed.completedDaysCount === "number" && parsed.completedDaysCount > 0
        ? Array.from(
            { length: Math.min(30, Math.floor(parsed.completedDaysCount)) },
            (_, idx) => idx + 1
          )
        : [];

    return {
      ...createEmptyState(),
      ...parsed,
      recommendations: Array.isArray(parsed.recommendations) ? parsed.recommendations : [],
      dailyTasks: Array.isArray(parsed.dailyTasks) ? parsed.dailyTasks : [],
      savedOpportunityIds: Array.isArray(parsed.savedOpportunityIds)
        ? parsed.savedOpportunityIds
        : [],
      completedDayNumbers: validDayNumbers,
      completedDaysCount: validDayNumbers.length,
      mentorMessages: Array.isArray(parsed.mentorMessages)
        ? parsed.mentorMessages.filter((m) => m?.source !== "fallback")
        : [],
    };
  } catch {
    return createEmptyState();
  }
}

export function saveCareerOSState(state: CareerOSState): void {
  if (typeof window === "undefined") return;
  try {
    const payload: CareerOSState = {
      ...state,
      lastUpdatedAt: new Date().toISOString(),
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function resetCareerOSState(): CareerOSState {
  const empty = createEmptyState();
  saveCareerOSState(empty);
  return empty;
}

export function loadDemoCareerOSState(): CareerOSState {
  const demo = createDemoState();
  saveCareerOSState(demo);
  return demo;
}

export interface ProgressSummary {
  totalMilestones: number;
  completedMilestones: number;
  totalDailyTasks: number;
  completedDailyTasks: number;
  overallPercent: number;
  activeWeekNumber: number;
  nextActionTitle: string;
  nextActionDetail: string;
  nextActionTargetView: "onboarding" | "discovery" | "roadmap" | "daily" | "mentor";
}

export function computeProgressSummary(state: CareerOSState): ProgressSummary {
  const totalMilestones = state.roadmap
    ? state.roadmap.weeks.reduce((sum, w) => sum + w.milestones.length, 0)
    : 0;
  const completedMilestones = state.roadmap
    ? state.roadmap.weeks.reduce(
        (sum, w) => sum + w.milestones.filter((m) => m.completed).length,
        0
      )
    : 0;

  const totalDailyTasks = state.dailyTasks.length;
  const completedDailyTasks = state.dailyTasks.filter((t) => t.completed).length;

  const totalUnits = totalMilestones + totalDailyTasks;
  const completedUnits = completedMilestones + completedDailyTasks;
  const overallPercent = totalUnits > 0 ? Math.round((completedUnits / totalUnits) * 100) : 0;

  let activeWeekNumber = 1;
  if (state.roadmap) {
    const firstIncompleteWeek = state.roadmap.weeks.find((w) =>
      w.milestones.some((m) => !m.completed)
    );
    activeWeekNumber = firstIncompleteWeek ? firstIncompleteWeek.weekNumber : 4;
  }

  if (!state.profile) {
    return {
      totalMilestones,
      completedMilestones,
      totalDailyTasks,
      completedDailyTasks,
      overallPercent,
      activeWeekNumber,
      nextActionTitle: "Complete your student profile",
      nextActionDetail:
        "Tell PATHLY AI about your education stage, skills, and daily study time—or load the 1-click demo student journey.",
      nextActionTargetView: "onboarding",
    };
  }

  if (!state.selectedCareerId || !state.roadmap) {
    return {
      totalMilestones,
      completedMilestones,
      totalDailyTasks,
      completedDailyTasks,
      overallPercent,
      activeWeekNumber,
      nextActionTitle: "Choose a career path to unlock your 30-day roadmap",
      nextActionDetail:
        "Review your 3 AI-recommended career paths and select one to generate weekly milestones and projects.",
      nextActionTargetView: "discovery",
    };
  }

  const nextDailyTask = state.dailyTasks.find((t) => !t.completed);
  if (nextDailyTask) {
    return {
      totalMilestones,
      completedMilestones,
      totalDailyTasks,
      completedDailyTasks,
      overallPercent,
      activeWeekNumber,
      nextActionTitle: nextDailyTask.title,
      nextActionDetail: `Today's ${nextDailyTask.category} task (${nextDailyTask.durationMinutes} min): ${nextDailyTask.description}`,
      nextActionTargetView: "daily",
    };
  }

  const activeWeek = state.roadmap.weeks.find((w) => w.weekNumber === activeWeekNumber);
  const nextMilestone = activeWeek?.milestones.find((m) => !m.completed);
  if (nextMilestone && activeWeek) {
    return {
      totalMilestones,
      completedMilestones,
      totalDailyTasks,
      completedDailyTasks,
      overallPercent,
      activeWeekNumber,
      nextActionTitle: nextMilestone.title,
      nextActionDetail: `Week ${activeWeek.weekNumber} milestone · Project focus: ${activeWeek.project.title}`,
      nextActionTargetView: "roadmap",
    };
  }

  return {
    totalMilestones,
    completedMilestones,
    totalDailyTasks,
    completedDailyTasks,
    overallPercent,
    activeWeekNumber,
    nextActionTitle: "Generate your next day's 3 action tasks",
    nextActionDetail:
      "You completed your current tasks! Advance to the next day or review sample hackathons and projects.",
    nextActionTargetView: "daily",
  };
}
