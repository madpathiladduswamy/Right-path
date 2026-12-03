import {
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Compass,
  ListChecks,
  MessageSquare,
} from "lucide-react";
import { SAMPLE_OPPORTUNITIES } from "../../shared/demoData.ts";
import type { CareerOSState } from "../../shared/types.ts";
import { computeProgressSummary } from "../lib/storage.ts";

export type AppViewId =
  | "dashboard"
  | "discovery"
  | "roadmap"
  | "daily"
  | "opportunities"
  | "mentor"
  | "onboarding";

interface DashboardViewProps {
  state: CareerOSState;
  onNavigate: (view: AppViewId) => void;
}

export function DashboardView({ state, onNavigate }: DashboardViewProps) {
  const progress = computeProgressSummary(state);
  const selectedCareer =
    state.recommendations.find((r) => r.id === state.selectedCareerId) ?? null;
  const savedOpportunities = SAMPLE_OPPORTUNITIES.filter((opp) =>
    state.savedOpportunityIds.includes(opp.id)
  );

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Overall Path Completion</p>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span className="text-3xl font-bold text-slate-950 font-mono tabular-nums">
              {progress.overallPercent}%
            </span>
            <span className="text-xs text-slate-500 font-mono tabular-nums">
              Week {progress.activeWeekNumber} of 4
            </span>
          </div>
          <div className="mt-3 h-2 w-full rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full bg-violet-700 transition-all duration-300"
              style={{ width: `${progress.overallPercent}%` }}
            />
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Roadmap Milestones</p>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span className="text-3xl font-bold text-slate-950 font-mono tabular-nums">
              {progress.completedMilestones}/{progress.totalMilestones}
            </span>
            <span className="text-xs text-slate-500">Completed</span>
          </div>
          <p className="mt-3 text-xs text-slate-600 truncate">
            {selectedCareer ? selectedCareer.title : "No career path chosen yet"}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Today&apos;s Action Plan</p>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span className="text-3xl font-bold text-slate-950 font-mono tabular-nums">
              {progress.completedDailyTasks}/{progress.totalDailyTasks}
            </span>
            <span className="text-xs text-slate-500 font-mono tabular-nums">
              Day {state.dailyDayNumber}
            </span>
          </div>
          <p className="mt-3 text-xs text-slate-600 truncate">
            {state.dailyFocusTheme || "Generate 3 daily tasks to start"}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Daily Study Commitment</p>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span className="text-3xl font-bold text-slate-950 font-mono tabular-nums">
              {state.profile ? `${state.profile.dailyHours}h` : "—"}
            </span>
            <span className="text-xs text-slate-500 font-mono tabular-nums">
              {state.completedDaysCount} days logged
            </span>
          </div>
          <p className="mt-3 text-xs text-slate-600 truncate">
            {state.profile ? `${state.profile.educationLevel} · ${state.profile.skillLevel}` : "Profile pending"}
          </p>
        </div>
      </div>

      <section className="rounded-xl border border-slate-200 bg-slate-950 text-white p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-medium text-violet-300">Next Recommended Action</p>
            <h2 className="text-xl font-bold tracking-tight text-balance">
              {progress.nextActionTitle}
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">{progress.nextActionDetail}</p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate(progress.nextActionTargetView)}
              className="inline-flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-violet-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
            >
              Take Next Action
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate("mentor")}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm font-medium text-slate-200 hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
            >
              <MessageSquare className="h-4 w-4" aria-hidden="true" />
              Ask AI Mentor
            </button>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="lg:col-span-2 rounded-xl border border-slate-200 bg-white">
          <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-6 py-4">
            <div>
              <h2 className="text-base font-semibold text-slate-950">30-Day Roadmap Progress</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {state.roadmap
                  ? `${state.roadmap.careerTitle} · 4 weekly sprints`
                  : "Select a career path to generate your weekly sprints"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate(state.roadmap ? "roadmap" : "discovery")}
              className="text-xs font-semibold text-violet-700 hover:text-violet-900 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {state.roadmap ? "Open Full Roadmap" : "Explore Careers"}
            </button>
          </div>

          {state.roadmap ? (
            <div className="divide-y divide-slate-200">
              {state.roadmap.weeks.map((week) => {
                const done = week.milestones.filter((m) => m.completed).length;
                const total = week.milestones.length;
                const pct = total > 0 ? Math.round((done / total) * 100) : 0;
                return (
                  <div key={week.weekNumber} className="px-6 py-4 space-y-2.5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold text-slate-900">
                          Week {week.weekNumber}: {week.title}
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          Mini-Project: {week.project.title}
                        </p>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <span className="text-xs font-mono tabular-nums text-slate-600">
                          {done}/{total} milestones ({pct}%)
                        </span>
                      </div>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className={`h-full transition-all duration-300 ${
                          pct === 100 ? "bg-emerald-600" : "bg-blue-700"
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="p-8 text-center space-y-3">
              <Compass className="h-8 w-8 text-slate-400 mx-auto" aria-hidden="true" />
              <p className="text-sm font-medium text-slate-800">No 30-day roadmap active yet</p>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Complete your student profile and pick one of the three AI-recommended career paths
                to unlock weekly milestones and mini-projects.
              </p>
              <button
                type="button"
                onClick={() => onNavigate(state.profile ? "discovery" : "onboarding")}
                className="inline-flex items-center gap-2 rounded-lg bg-slate-950 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
              >
                {state.profile ? "Go to Career Discovery" : "Start Onboarding"}
              </button>
            </div>
          )}
        </section>

        <div className="space-y-6">
          <section className="rounded-xl border border-slate-200 bg-white">
            <div className="flex items-center justify-between gap-2 border-b border-slate-200 px-5 py-4">
              <h2 className="text-base font-semibold text-slate-950">Today&apos;s 3 Tasks</h2>
              <button
                type="button"
                onClick={() => onNavigate("daily")}
                className="text-xs font-semibold text-violet-700 hover:text-violet-900 whitespace-nowrap cursor-pointer"
              >
                Open Planner
              </button>
            </div>
            {state.dailyTasks.length > 0 ? (
              <ul className="divide-y divide-slate-200">
                {state.dailyTasks.map((task) => (
                  <li key={task.id} className="px-5 py-3.5 flex items-start gap-3">
                    <CheckCircle2
                      className={`h-4 w-4 shrink-0 mt-0.5 ${
                        task.completed ? "text-emerald-600" : "text-slate-300"
                      }`}
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <p
                        className={`text-sm font-medium ${
                          task.completed ? "line-through text-slate-400" : "text-slate-900"
                        }`}
                      >
                        {task.title}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5 font-mono tabular-nums">
                        {task.category} · {task.durationMinutes} min
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="p-6 text-center space-y-2">
                <ListChecks className="h-6 w-6 text-slate-400 mx-auto" aria-hidden="true" />
                <p className="text-xs text-slate-500">
                  Daily tasks appear once you select a career path.
                </p>
              </div>
            )}
          </section>

          <section className="rounded-xl border border-slate-200 bg-white">
            <div className="flex items-center justify-between gap-2 border-b border-slate-200 px-5 py-4">
              <h2 className="text-base font-semibold text-slate-950">Saved Sample Opportunities</h2>
              <button
                type="button"
                onClick={() => onNavigate("opportunities")}
                className="text-xs font-semibold text-violet-700 hover:text-violet-900 whitespace-nowrap cursor-pointer"
              >
                Browse All
              </button>
            </div>
            {savedOpportunities.length > 0 ? (
              <ul className="divide-y divide-slate-200">
                {savedOpportunities.map((opp) => (
                  <li key={opp.id} className="px-5 py-3.5">
                    <p className="text-sm font-medium text-slate-900">{opp.title}</p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {opp.category} · {opp.level}
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="p-6 text-center space-y-2">
                <Bookmark className="h-6 w-6 text-slate-400 mx-auto" aria-hidden="true" />
                <p className="text-xs text-slate-500">
                  Save sample hackathons, workshops, or projects to track preparation steps.
                </p>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
