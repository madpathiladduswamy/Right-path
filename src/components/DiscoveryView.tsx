import { ArrowRight, CheckCircle2, Info, RefreshCw } from "lucide-react";
import { CAREER_DISCOVERY_DISCLAIMER } from "../../shared/demoData.ts";
import type { CareerRecommendation, DataSource, StudentProfile } from "../../shared/types.ts";
import { FallbackNotice } from "./FallbackNotice.tsx";

interface DiscoveryViewProps {
  profile: StudentProfile | null;
  recommendations: CareerRecommendation[];
  selectedCareerId: string | null;
  source?: DataSource;
  fallbackReason?: string;
  loadingDiscovery: boolean;
  loadingRoadmapId: string | null;
  onRefreshDiscovery: () => Promise<void>;
  onSelectCareer: (career: CareerRecommendation) => Promise<void>;
  onGoToOnboarding: () => void;
}

export function DiscoveryView({
  profile,
  recommendations,
  selectedCareerId,
  source,
  fallbackReason,
  loadingDiscovery,
  loadingRoadmapId,
  onRefreshDiscovery,
  onSelectCareer,
  onGoToOnboarding,
}: DiscoveryViewProps) {
  if (!profile) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center max-w-xl mx-auto space-y-3">
        <h2 className="text-lg font-semibold text-slate-950">Complete Your Profile First</h2>
        <p className="text-sm text-slate-600">
          Add your education stage, branch, interests, and daily study time so Gemini AI can
          recommend three tailored career paths.
        </p>
        <button
          type="button"
          onClick={onGoToOnboarding}
          className="inline-flex items-center gap-2 rounded-lg bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 cursor-pointer"
        >
          Go to Onboarding
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-950 tracking-tight">Career Discovery</h1>
          <p className="text-sm text-slate-600 mt-1">
            {source === "demo"
              ? "Preloaded sample demo paths"
              : source === "fallback"
                ? "Offline starter paths"
                : "Three Gemini AI-recommended paths"}{" "}
            tailored for {profile.name} · {profile.educationLevel} ·{" "}
            <span className="font-mono tabular-nums">{profile.dailyHours}h/day</span>
          </p>
        </div>
        <button
          type="button"
          onClick={onRefreshDiscovery}
          disabled={loadingDiscovery || Boolean(loadingRoadmapId)}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600 disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RefreshCw
            className={`h-4 w-4 ${loadingDiscovery ? "animate-spin" : ""}`}
            aria-hidden="true"
          />
          {loadingDiscovery ? "Generating Paths..." : "Regenerate 3 Paths"}
        </button>
      </div>

      <div
        role="note"
        className="flex items-start gap-3 rounded-xl border border-blue-200 bg-blue-50/70 px-4 py-3 text-sm text-slate-800"
      >
        <Info className="h-4 w-4 shrink-0 text-blue-700 mt-0.5" aria-hidden="true" />
        <p>{CAREER_DISCOVERY_DISCLAIMER}</p>
      </div>

      {source === "fallback" && (
        <FallbackNotice
          reason={fallbackReason}
          onRetry={onRefreshDiscovery}
          retrying={loadingDiscovery}
        />
      )}

      {loadingDiscovery ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5" aria-busy="true">
          {[1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="rounded-xl border border-slate-200 bg-white p-6 space-y-4 animate-pulse"
            >
              <div className="h-5 w-2/3 rounded bg-slate-200" />
              <div className="h-4 w-full rounded bg-slate-100" />
              <div className="h-16 w-full rounded bg-slate-100" />
              <div className="h-10 w-full rounded bg-slate-200" />
            </div>
          ))}
        </div>
      ) : recommendations.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center space-y-3">
          <p className="text-sm font-medium text-slate-800">No career paths generated yet.</p>
          <button
            type="button"
            onClick={onRefreshDiscovery}
            className="inline-flex items-center gap-2 rounded-lg bg-slate-950 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 cursor-pointer"
          >
            Generate 3 Career Paths with Gemini
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-stretch">
          {recommendations.map((career, index) => {
            const isSelected = career.id === selectedCareerId;
            const isBuilding = loadingRoadmapId === career.id;

            return (
              <article
                key={career.id}
                className={`flex flex-col justify-between rounded-xl border bg-white p-6 transition-colors ${
                  isSelected
                    ? "border-violet-700 ring-1 ring-violet-700"
                    : "border-slate-200 hover:border-slate-300"
                }`}
              >
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <p className="text-xs font-medium text-slate-500">
                      Option 0{index + 1}
                      {isSelected ? " · Currently Active Path" : ""}
                    </p>
                    <h2 className="text-lg font-bold text-slate-950 leading-snug">
                      {career.title}
                    </h2>
                    <p className="text-sm font-medium text-violet-800">{career.matchSummary}</p>
                  </div>

                  <p className="text-sm text-slate-600 leading-relaxed">{career.whyItFits}</p>

                  <div className="border-t border-slate-100 pt-3.5 space-y-2.5">
                    <div>
                      <p className="text-xs font-semibold text-slate-800">Skills Required</p>
                      <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                        {career.requiredSkills.join(" · ")}
                      </p>
                    </div>

                    {career.skillsYouHave.length > 0 && (
                      <div>
                        <p className="text-xs font-semibold text-emerald-800">
                          Strengths You Already Have
                        </p>
                        <p className="text-xs text-slate-600 mt-1">
                          {career.skillsYouHave.join(" · ")}
                        </p>
                      </div>
                    )}

                    <div>
                      <p className="text-xs font-semibold text-blue-800">Next Skills to Build</p>
                      <p className="text-xs text-slate-600 mt-1">
                        {career.skillsToBuild.join(" · ")}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs font-semibold text-slate-800">7-Day Starter Milestone</p>
                      <p className="text-xs text-slate-600 mt-1">{career.firstMilestone}</p>
                    </div>

                    <div>
                      <p className="text-xs font-semibold text-slate-800">Outlook</p>
                      <p className="text-xs text-slate-600 mt-1">{career.growthOutlook}</p>
                    </div>
                  </div>
                </div>

                <div className="pt-5 mt-5 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => onSelectCareer(career)}
                    disabled={Boolean(loadingRoadmapId)}
                    className={`w-full inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600 disabled:opacity-60 ${
                      isSelected
                        ? "bg-violet-700 text-white hover:bg-violet-800"
                        : "bg-slate-950 text-white hover:bg-slate-800"
                    }`}
                  >
                    {isBuilding ? (
                      <>
                        <RefreshCw className="h-4 w-4 animate-spin" aria-hidden="true" />
                        Building 30-Day Roadmap...
                      </>
                    ) : isSelected ? (
                      <>
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                        Active Path · Rebuild Roadmap
                      </>
                    ) : (
                      <>
                        Choose Path &amp; Build Roadmap
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
