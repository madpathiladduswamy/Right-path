import {
  BookOpen,
  CheckSquare,
  FolderGit2,
  MessageSquare,
  RefreshCw,
  Square,
} from "lucide-react";
import { useState } from "react";
import type { CareerRoadmap } from "../../shared/types.ts";
import { FallbackNotice } from "./FallbackNotice.tsx";

interface RoadmapViewProps {
  roadmap: CareerRoadmap | null;
  loading: boolean;
  onToggleMilestone: (weekNumber: number, milestoneId: string) => void;
  onRegenerateRoadmap: () => Promise<void>;
  onAskMentorAboutProject: (weekNumber: number, projectTitle: string) => void;
  onGoToDiscovery: () => void;
}

export function RoadmapView({
  roadmap,
  loading,
  onToggleMilestone,
  onRegenerateRoadmap,
  onAskMentorAboutProject,
  onGoToDiscovery,
}: RoadmapViewProps) {
  const [selectedWeek, setSelectedWeek] = useState<number | "all">(1);

  if (loading) {
    return (
      <div className="space-y-4" aria-busy="true">
        <div className="h-24 rounded-xl border border-slate-200 bg-white p-6 animate-pulse" />
        <div className="h-72 rounded-xl border border-slate-200 bg-white p-6 animate-pulse" />
      </div>
    );
  }

  if (!roadmap) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center max-w-xl mx-auto space-y-3">
        <h2 className="text-lg font-semibold text-slate-950">No 30-Day Roadmap Selected</h2>
        <p className="text-sm text-slate-600">
          Choose one of your three career paths in Career Discovery to generate a personalized
          4-week roadmap with weekly milestones, resources, and hands-on mini-projects.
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

  const totalMilestones = roadmap.weeks.reduce((sum, w) => sum + w.milestones.length, 0);
  const completedMilestones = roadmap.weeks.reduce(
    (sum, w) => sum + w.milestones.filter((m) => m.completed).length,
    0
  );

  const visibleWeeks =
    selectedWeek === "all"
      ? roadmap.weeks
      : roadmap.weeks.filter((w) => w.weekNumber === selectedWeek);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-violet-700">
            30-Day Personalized Roadmap ·{" "}
            {roadmap.source === "demo"
              ? "Sample Demo"
              : roadmap.source === "fallback"
                ? "Offline Starter"
                : "Gemini AI"}
          </p>
          <h1 className="text-2xl font-bold text-slate-950 tracking-tight mt-0.5">
            {roadmap.careerTitle}
          </h1>
          <p className="text-sm text-slate-600 mt-1 max-w-3xl">{roadmap.overview}</p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <div className="text-right hidden sm:block">
            <p className="text-xs text-slate-500">Progress</p>
            <p className="text-sm font-semibold font-mono tabular-nums text-slate-900">
              {completedMilestones}/{totalMilestones} milestones
            </p>
          </div>
          <button
            type="button"
            onClick={onRegenerateRoadmap}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Regenerate Roadmap
          </button>
        </div>
      </div>

      {roadmap.source === "fallback" && (
        <FallbackNotice reason={roadmap.fallbackReason} onRetry={onRegenerateRoadmap} />
      )}

      <div
        role="tablist"
        aria-label="Roadmap Weeks"
        className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-slate-200/70 p-1"
      >
        {roadmap.weeks.map((week) => {
          const done = week.milestones.filter((m) => m.completed).length;
          const active = selectedWeek === week.weekNumber;
          return (
            <button
              key={week.weekNumber}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelectedWeek(week.weekNumber)}
              className={`rounded-md px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600 ${
                active
                  ? "bg-white text-slate-950 shadow-xs"
                  : "text-slate-600 hover:text-slate-950"
              }`}
            >
              Week {week.weekNumber}{" "}
              <span className="font-mono tabular-nums text-slate-500 ml-1">
                ({done}/{week.milestones.length})
              </span>
            </button>
          );
        })}
        <button
          type="button"
          role="tab"
          aria-selected={selectedWeek === "all"}
          onClick={() => setSelectedWeek("all")}
          className={`rounded-md px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600 ${
            selectedWeek === "all"
              ? "bg-white text-slate-950 shadow-xs"
              : "text-slate-600 hover:text-slate-950"
          }`}
        >
          All 4 Weeks
        </button>
      </div>

      <div className="space-y-6">
        {visibleWeeks.map((week) => {
          const done = week.milestones.filter((m) => m.completed).length;
          return (
            <section
              key={week.weekNumber}
              className="rounded-xl border border-slate-200 bg-white overflow-hidden"
            >
              <div className="border-b border-slate-200 px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-medium text-slate-500">
                    Week {week.weekNumber} · {week.theme}
                  </p>
                  <h2 className="text-lg font-bold text-slate-950 mt-0.5">{week.title}</h2>
                  <p className="text-sm text-slate-600 mt-1">{week.goal}</p>
                </div>
                <span className="text-xs font-semibold font-mono tabular-nums text-slate-700 shrink-0">
                  {done}/{week.milestones.length} completed
                </span>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
                <div className="p-6 space-y-3">
                  <h3 className="text-sm font-semibold text-slate-900">Weekly Milestones</h3>
                  <ul className="space-y-2.5">
                    {week.milestones.map((m) => (
                      <li key={m.id}>
                        <button
                          type="button"
                          onClick={() => onToggleMilestone(week.weekNumber, m.id)}
                          aria-pressed={m.completed}
                          className="w-full text-left flex items-start gap-2.5 rounded-lg p-2 -mx-2 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600 cursor-pointer transition-colors"
                        >
                          {m.completed ? (
                            <CheckSquare
                              className="h-4 w-4 shrink-0 text-emerald-600 mt-0.5"
                              aria-hidden="true"
                            />
                          ) : (
                            <Square
                              className="h-4 w-4 shrink-0 text-slate-400 mt-0.5"
                              aria-hidden="true"
                            />
                          )}
                          <span
                            className={`text-sm leading-snug ${
                              m.completed ? "line-through text-slate-400" : "text-slate-800"
                            }`}
                          >
                            {m.title}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-6 space-y-3">
                  <div className="flex items-center gap-2">
                    <BookOpen className="h-4 w-4 text-blue-700" aria-hidden="true" />
                    <h3 className="text-sm font-semibold text-slate-900">Recommended Resources</h3>
                  </div>
                  <ul className="divide-y divide-slate-100">
                    {week.resources.map((res, idx) => (
                      <li key={idx} className="py-2.5 first:pt-0 last:pb-0">
                        <p className="text-sm font-medium text-slate-900">{res.title}</p>
                        <p className="text-xs text-slate-500 mt-0.5 font-mono tabular-nums">
                          {res.provider} · {res.type} · ~{res.estimatedMinutes} min
                        </p>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-6 flex flex-col justify-between gap-4 bg-slate-50/50">
                  <div className="space-y-2.5">
                    <div className="flex items-center gap-2">
                      <FolderGit2 className="h-4 w-4 text-violet-700" aria-hidden="true" />
                      <h3 className="text-sm font-semibold text-slate-900">Weekly Mini-Project</h3>
                    </div>
                    <p className="text-sm font-semibold text-slate-950">{week.project.title}</p>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {week.project.description}
                    </p>
                    <div className="pt-1">
                      <p className="text-xs font-semibold text-slate-700">Target Deliverable</p>
                      <p className="text-xs text-slate-600 mt-0.5">{week.project.deliverable}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onAskMentorAboutProject(week.weekNumber, week.project.title)}
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600 whitespace-nowrap cursor-pointer"
                  >
                    <MessageSquare className="h-3.5 w-3.5 text-violet-700" aria-hidden="true" />
                    Ask AI Mentor to Break Down Project
                  </button>
                </div>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
