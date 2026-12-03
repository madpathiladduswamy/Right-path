import {
  ArrowRight,
  CheckCircle2,
  CheckSquare,
  Clock,
  RefreshCw,
  Square,
} from "lucide-react";
import type { DailyTask, DataSource, StudentProfile } from "../../shared/types.ts";
import { FallbackNotice } from "./FallbackNotice.tsx";

interface DailyPlannerViewProps {
  profile: StudentProfile | null;
  careerTitle: string | null;
  tasks: DailyTask[];
  dayNumber: number;
  focusTheme: string;
  source?: DataSource;
  fallbackReason?: string;
  loading: boolean;
  onToggleTask: (taskId: string) => void;
  onGenerateTasks: (nextDayNumber: number) => Promise<void>;
  onGoToOnboarding: () => void;
  onGoToDiscovery: () => void;
}

export function DailyPlannerView({
  profile,
  careerTitle,
  tasks,
  dayNumber,
  focusTheme,
  source,
  fallbackReason,
  loading,
  onToggleTask,
  onGenerateTasks,
  onGoToOnboarding,
  onGoToDiscovery,
}: DailyPlannerViewProps) {
  if (!profile) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center max-w-xl mx-auto space-y-3">
        <h2 className="text-lg font-semibold text-slate-950">Set Up Your Profile First</h2>
        <p className="text-sm text-slate-600">
          Your daily tasks are calibrated to your available study time and current skill level.
        </p>
        <button
          type="button"
          onClick={onGoToOnboarding}
          className="inline-flex items-center gap-2 rounded-lg bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 cursor-pointer"
        >
          Complete Onboarding
        </button>
      </div>
    );
  }

  if (!careerTitle) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center max-w-xl mx-auto space-y-3">
        <h2 className="text-lg font-semibold text-slate-950">Choose a Career Path First</h2>
        <p className="text-sm text-slate-600">
          Pick one of your three career recommendations so Gemini can generate three focused daily
          actions aligned with your roadmap.
        </p>
        <button
          type="button"
          onClick={onGoToDiscovery}
          className="inline-flex items-center gap-2 rounded-lg bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 cursor-pointer"
        >
          Open Career Discovery
        </button>
      </div>
    );
  }

  const completedCount = tasks.filter((t) => t.completed).length;
  const totalMinutes = tasks.reduce((sum, t) => sum + t.durationMinutes, 0);
  const completedMinutes = tasks
    .filter((t) => t.completed)
    .reduce((sum, t) => sum + t.durationMinutes, 0);
  const allCompleted = tasks.length > 0 && completedCount === tasks.length;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-violet-700 font-mono tabular-nums">
            Day {dayNumber} of 30 · {careerTitle}
            {source === "demo"
              ? " · Sample Demo"
              : source === "fallback"
                ? " · Offline Starter"
                : source === "gemini"
                  ? " · Gemini AI"
                  : ""}
          </p>
          <h1 className="text-2xl font-bold text-slate-950 tracking-tight mt-0.5">
            Daily Action Planner
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            {focusTheme || "Three focused, achievable tasks sized to your daily study budget."}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onGenerateTasks(dayNumber)}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600 disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} aria-hidden="true" />
          {loading ? "Generating 3 Tasks..." : "Refresh Today's 3 Tasks"}
        </button>
      </div>

      {source === "fallback" && (
        <FallbackNotice
          reason={fallbackReason}
          onRetry={() => onGenerateTasks(dayNumber)}
          retrying={loading}
        />
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Tasks Completed</p>
          <p className="text-xl font-bold text-slate-950 font-mono tabular-nums mt-1">
            {completedCount} / {tasks.length || 3}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Minutes Completed</p>
          <p className="text-xl font-bold text-slate-950 font-mono tabular-nums mt-1">
            {completedMinutes} / {totalMinutes} min
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Daily Target Budget</p>
          <p className="text-xl font-bold text-slate-950 font-mono tabular-nums mt-1">
            {Math.round(profile.dailyHours * 60)} min ({profile.dailyHours}h)
          </p>
        </div>
      </div>

      {loading ? (
        <div className="space-y-3" aria-busy="true">
          {[1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="h-24 rounded-xl border border-slate-200 bg-white p-5 animate-pulse"
            />
          ))}
        </div>
      ) : tasks.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center space-y-3">
          <p className="text-sm font-medium text-slate-800">No daily tasks generated yet.</p>
          <button
            type="button"
            onClick={() => onGenerateTasks(dayNumber)}
            className="inline-flex items-center gap-2 rounded-lg bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 cursor-pointer"
          >
            Generate Today&apos;s 3 Tasks
          </button>
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white divide-y divide-slate-200">
          {tasks.map((task, idx) => (
            <div key={task.id} className="p-5 sm:p-6">
              <button
                type="button"
                onClick={() => onToggleTask(task.id)}
                aria-pressed={task.completed}
                className="w-full text-left flex items-start gap-4 group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600 rounded-lg"
              >
                <span className="mt-0.5 shrink-0">
                  {task.completed ? (
                    <CheckSquare className="h-5 w-5 text-emerald-600" aria-hidden="true" />
                  ) : (
                    <Square
                      className="h-5 w-5 text-slate-400 group-hover:text-violet-700"
                      aria-hidden="true"
                    />
                  )}
                </span>
                <div className="flex-1 min-w-0 space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p
                      className={`text-base font-semibold ${
                        task.completed ? "line-through text-slate-400" : "text-slate-950"
                      }`}
                    >
                      0{idx + 1}. {task.title}
                    </p>
                    <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 font-mono tabular-nums shrink-0">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      {task.category} · {task.durationMinutes} min
                    </span>
                  </div>
                  <p
                    className={`text-sm leading-relaxed ${
                      task.completed ? "text-slate-400" : "text-slate-600"
                    }`}
                  >
                    {task.description}
                  </p>
                </div>
              </button>
            </div>
          ))}
        </div>
      )}

      {allCompleted && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/80 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="h-5 w-5 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-emerald-950">
                All 3 tasks completed for Day {dayNumber}!
              </p>
              <p className="text-xs text-emerald-800 mt-0.5">
                Consistent small steps beat cramming. Ready to plan Day {Math.min(30, dayNumber + 1)}?
              </p>
            </div>
          </div>
          {dayNumber < 30 && (
            <button
              type="button"
              onClick={() => onGenerateTasks(dayNumber + 1)}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Generate Day {dayNumber + 1} Plan
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
