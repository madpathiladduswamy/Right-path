import {
  CalendarCheck2,
  Compass,
  LayoutDashboard,
  Map,
  Menu,
  MessageSquare,
  RotateCcw,
  Rocket,
  UserCheck,
  UserCog,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import type {
  CareerOSState,
  CareerRecommendation,
  OpportunityItem,
  StudentProfile,
} from "../shared/types.ts";
import { DashboardView, type AppViewId } from "./components/DashboardView.tsx";
import { DailyPlannerView } from "./components/DailyPlannerView.tsx";
import { DiscoveryView } from "./components/DiscoveryView.tsx";
import { MentorView } from "./components/MentorView.tsx";
import { OnboardingView } from "./components/OnboardingView.tsx";
import { OpportunitiesView } from "./components/OpportunitiesView.tsx";
import { RoadmapView } from "./components/RoadmapView.tsx";
import {
  fetchCareerDiscovery,
  fetchCareerRoadmap,
  fetchDailyTasks,
  fetchMentorReply,
} from "./lib/api.ts";
import {
  loadCareerOSState,
  loadDemoCareerOSState,
  resetCareerOSState,
  saveCareerOSState,
} from "./lib/storage.ts";

const DEMO_AVATAR_URL = "/src/assets/images/avatar_demo_student_1796296868922.jpg";

interface NavItem {
  id: AppViewId;
  label: string;
  icon: typeof LayoutDashboard;
}

const NAV_ITEMS: NavItem[] = [
  { id: "dashboard", label: "Overview", icon: LayoutDashboard },
  { id: "discovery", label: "Career Discovery", icon: Compass },
  { id: "roadmap", label: "30-Day Roadmap", icon: Map },
  { id: "daily", label: "Daily Planner", icon: CalendarCheck2 },
  { id: "opportunities", label: "Opportunities", icon: Rocket },
  { id: "mentor", label: "AI Mentor", icon: MessageSquare },
  { id: "onboarding", label: "Student Profile", icon: UserCog },
];

export default function App() {
  const [state, setState] = useState<CareerOSState>(() => loadCareerOSState());
  const [activeView, setActiveView] = useState<AppViewId>(() =>
    loadCareerOSState().profile ? "dashboard" : "onboarding"
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [loadingDiscovery, setLoadingDiscovery] = useState(false);
  const [loadingRoadmapId, setLoadingRoadmapId] = useState<string | null>(null);
  const [loadingDailyTasks, setLoadingDailyTasks] = useState(false);
  const [loadingMentor, setLoadingMentor] = useState(false);
  const [mentorError, setMentorError] = useState<string | null>(null);
  const [lastFailedMentorQuestion, setLastFailedMentorQuestion] = useState<string | null>(null);
  const [suggestedFollowUps, setSuggestedFollowUps] = useState<string[]>([]);
  const [globalError, setGlobalError] = useState<string | null>(null);
  const [avatarFailed, setAvatarFailed] = useState(false);

  useEffect(() => {
    saveCareerOSState(state);
  }, [state]);

  const selectedCareer =
    state.recommendations.find((r) => r.id === state.selectedCareerId) ?? null;

  function navigateTo(view: AppViewId) {
    setActiveView(view);
    setMobileMenuOpen(false);
    setGlobalError(null);
  }

  function handleLoadDemo() {
    const demoState = loadDemoCareerOSState();
    setState(demoState);
    setSuggestedFollowUps([
      "What should I finish in Week 1 first?",
      "Explain how to structure the Study-Hours CLI project",
      "Which sample hackathon suits a 1st-year beginner?",
    ]);
    setGlobalError(null);
    setActiveView("dashboard");
    setMobileMenuOpen(false);
  }

  function handleResetWorkspace() {
    const fresh = resetCareerOSState();
    setState(fresh);
    setSuggestedFollowUps([]);
    setGlobalError(null);
    setActiveView("onboarding");
    setMobileMenuOpen(false);
  }

  async function handleSubmitProfile(profile: StudentProfile) {
    setLoadingDiscovery(true);
    setGlobalError(null);
    try {
      const discovery = await fetchCareerDiscovery(profile);
      setState((prev) => ({
        ...prev,
        profile,
        recommendations: discovery.recommendations,
        discoverySource: discovery.source,
        discoveryFallbackReason: discovery.fallbackReason,
        selectedCareerId: null,
        roadmap: null,
        dailyTasks: [],
        dailyDayNumber: 1,
        dailyFocusTheme: "",
        completedDaysCount: 0,
        completedDayNumbers: [],
        isDemoMode: false,
      }));
      setActiveView("discovery");
    } catch (err) {
      setGlobalError(err instanceof Error ? err.message : "Could not generate career paths.");
    } finally {
      setLoadingDiscovery(false);
    }
  }

  async function handleRefreshDiscovery() {
    if (!state.profile) return;
    setLoadingDiscovery(true);
    setGlobalError(null);
    try {
      const discovery = await fetchCareerDiscovery(state.profile);
      setState((prev) => ({
        ...prev,
        recommendations: discovery.recommendations,
        discoverySource: discovery.source,
        discoveryFallbackReason: discovery.fallbackReason,
      }));
    } catch (err) {
      setGlobalError(err instanceof Error ? err.message : "Could not refresh recommendations.");
    } finally {
      setLoadingDiscovery(false);
    }
  }

  async function handleSelectCareer(career: CareerRecommendation) {
    if (!state.profile) return;
    setLoadingRoadmapId(career.id);
    setGlobalError(null);
    try {
      const roadmap = await fetchCareerRoadmap(state.profile, career.title);
      const daily = await fetchDailyTasks({
        profile: state.profile,
        careerTitle: career.title,
        roadmap,
        dayNumber: 1,
        previousTasks: [],
      });

      setState((prev) => ({
        ...prev,
        selectedCareerId: career.id,
        roadmap,
        dailyTasks: daily.tasks,
        dailyDayNumber: 1,
        dailyFocusTheme: daily.focusTheme,
        dailySource: daily.source,
        dailyFallbackReason: daily.fallbackReason,
      }));
      setActiveView("roadmap");
    } catch (err) {
      setGlobalError(err instanceof Error ? err.message : "Could not build 30-day roadmap.");
    } finally {
      setLoadingRoadmapId(null);
    }
  }

  async function handleRegenerateRoadmap() {
    if (!state.profile || !selectedCareer) return;
    setLoadingRoadmapId(selectedCareer.id);
    setGlobalError(null);
    try {
      const roadmap = await fetchCareerRoadmap(state.profile, selectedCareer.title);
      setState((prev) => ({
        ...prev,
        roadmap,
      }));
    } catch (err) {
      setGlobalError(err instanceof Error ? err.message : "Could not regenerate roadmap.");
    } finally {
      setLoadingRoadmapId(null);
    }
  }

  function handleToggleMilestone(weekNumber: number, milestoneId: string) {
    setState((prev) => {
      if (!prev.roadmap) return prev;
      return {
        ...prev,
        roadmap: {
          ...prev.roadmap,
          weeks: prev.roadmap.weeks.map((week) =>
            week.weekNumber !== weekNumber
              ? week
              : {
                  ...week,
                  milestones: week.milestones.map((m) =>
                    m.id === milestoneId ? { ...m, completed: !m.completed } : m
                  ),
                }
          ),
        },
      };
    });
  }

  function handleToggleDailyTask(taskId: string) {
    setState((prev) => {
      const updatedTasks = prev.dailyTasks.map((t) =>
        t.id === taskId ? { ...t, completed: !t.completed } : t
      );
      const isNowAllDone = updatedTasks.length > 0 && updatedTasks.every((t) => t.completed);
      const existingCompletedDays = Array.isArray(prev.completedDayNumbers)
        ? prev.completedDayNumbers
        : [];
      const daySet = new Set<number>(existingCompletedDays);

      if (isNowAllDone) {
        daySet.add(prev.dailyDayNumber);
      } else {
        daySet.delete(prev.dailyDayNumber);
      }

      const nextCompletedDayNumbers = Array.from(daySet).sort((a, b) => a - b);

      return {
        ...prev,
        dailyTasks: updatedTasks,
        completedDayNumbers: nextCompletedDayNumbers,
        completedDaysCount: nextCompletedDayNumbers.length,
      };
    });
  }

  async function handleGenerateDailyTasks(targetDayNumber: number) {
    if (!state.profile || !selectedCareer) return;
    setLoadingDailyTasks(true);
    setGlobalError(null);
    try {
      const res = await fetchDailyTasks({
        profile: state.profile,
        careerTitle: selectedCareer.title,
        roadmap: state.roadmap,
        dayNumber: targetDayNumber,
        previousTasks: state.dailyTasks,
      });
      setState((prev) => ({
        ...prev,
        dailyTasks: res.tasks,
        dailyDayNumber: targetDayNumber,
        dailyFocusTheme: res.focusTheme,
        dailySource: res.source,
        dailyFallbackReason: res.fallbackReason,
      }));
    } catch (err) {
      setGlobalError(err instanceof Error ? err.message : "Could not generate daily tasks.");
    } finally {
      setLoadingDailyTasks(false);
    }
  }

  function handleToggleSaveOpportunity(opportunityId: string) {
    setState((prev) => {
      const exists = prev.savedOpportunityIds.includes(opportunityId);
      return {
        ...prev,
        savedOpportunityIds: exists
          ? prev.savedOpportunityIds.filter((id) => id !== opportunityId)
          : [...prev.savedOpportunityIds, opportunityId],
      };
    });
  }

  async function handleSendMentorMessage(question: string, isRetry = false) {
    if (!state.profile) return;

    const priorMessages = state.mentorMessages;
    const historyPayload = (
      isRetry &&
      priorMessages.length > 0 &&
      priorMessages[priorMessages.length - 1].role === "user" &&
      priorMessages[priorMessages.length - 1].content === question
        ? priorMessages.slice(0, -1)
        : priorMessages
    ).map((m) => ({
      role: m.role,
      content: m.content,
    }));

    if (!isRetry) {
      const userMessage = {
        id: `user-${Date.now()}`,
        role: "user" as const,
        content: question,
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        mentorMessages: [...prev.mentorMessages, userMessage],
      }));
    }

    setLoadingMentor(true);
    setMentorError(null);
    setGlobalError(null);

    try {
      const res = await fetchMentorReply({
        profile: state.profile,
        careerTitle: selectedCareer?.title || state.profile.careerGoal,
        roadmap: state.roadmap,
        dailyTasks: state.dailyTasks,
        question,
        history: historyPayload,
      });

      const assistantMessage = {
        id: `assistant-${Date.now()}`,
        role: "assistant" as const,
        content: res.reply,
        createdAt: new Date().toISOString(),
        source: res.source,
      };

      setState((prev) => ({
        ...prev,
        mentorMessages: [...prev.mentorMessages, assistantMessage],
      }));
      setSuggestedFollowUps(res.suggestedFollowUps);
      setLastFailedMentorQuestion(null);
    } catch (err) {
      setLastFailedMentorQuestion(question);
      setMentorError(
        err instanceof Error ? err.message : "Could not reach the live Gemini AI Mentor."
      );
    } finally {
      setLoadingMentor(false);
    }
  }

  function handleAskMentorAboutProject(weekNumber: number, projectTitle: string) {
    setActiveView("mentor");
    void handleSendMentorMessage(
      `Break down Week ${weekNumber}'s mini-project ("${projectTitle}") into simple beginner steps I can finish in my ${state.profile?.dailyHours ?? 2}-hour daily sessions.`
    );
  }

  function handleAskMentorPrep(opportunity: OpportunityItem) {
    setActiveView("mentor");
    void handleSendMentorMessage(
      `How should I prepare for "${opportunity.title}" (${opportunity.category}, ${opportunity.level}) given my current roadmap progress? Focus skills: ${opportunity.focusSkills.join(", ")}.`
    );
  }

  function handleClearMentorChat() {
    setState((prev) => ({ ...prev, mentorMessages: [] }));
    setSuggestedFollowUps([]);
    setMentorError(null);
    setLastFailedMentorQuestion(null);
  }

  const currentViewLabel =
    NAV_ITEMS.find((item) => item.id === activeView)?.label ?? "Overview";

  const studentInitials = state.profile?.name
    ? state.profile.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "ST";

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-[#0B1221] text-white border-r border-slate-800">
        <div className="h-16 px-6 flex items-center border-b border-slate-800/80">
          <button
            type="button"
            onClick={() => navigateTo(state.profile ? "dashboard" : "onboarding")}
            className="text-lg font-extrabold tracking-tight text-white font-display whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 rounded"
          >
            PATHLY AI
          </button>
        </div>

        <nav className="flex-1 px-3 py-5 space-y-1" aria-label="Primary Navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateTo(item.id)}
                aria-current={isActive ? "page" : undefined}
                className={`w-full flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 ${
                  isActive
                    ? "bg-violet-700 text-white"
                    : "text-slate-300 hover:bg-slate-900 hover:text-white"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-800 space-y-3">
          {state.profile ? (
            <div className="flex items-center gap-3">
              {state.isDemoMode && !avatarFailed ? (
                <img
                  src={DEMO_AVATAR_URL}
                  alt={state.profile.name}
                  referrerPolicy="no-referrer"
                  onError={() => setAvatarFailed(true)}
                  className="h-9 w-9 rounded-lg object-cover shrink-0 border border-slate-700"
                />
              ) : (
                <div className="h-9 w-9 rounded-lg bg-violet-700 flex items-center justify-center text-xs font-bold text-white shrink-0">
                  {studentInitials}
                </div>
              )}
              <div className="min-w-0">
                <p className="text-sm font-semibold text-white truncate">{state.profile.name}</p>
                <p className="text-xs text-slate-400 truncate">
                  {state.isDemoMode ? "Demo Profile" : state.profile.educationLevel}
                </p>
              </div>
            </div>
          ) : (
            <p className="text-xs text-slate-400">No student profile saved yet.</p>
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleLoadDemo}
              className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800 whitespace-nowrap cursor-pointer"
            >
              <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Demo Profile
            </button>
            {state.profile && (
              <button
                type="button"
                onClick={handleResetWorkspace}
                aria-label="Reset workspace"
                title="Reset workspace"
                className="inline-flex items-center justify-center rounded-lg border border-slate-700 bg-slate-900 p-2 text-slate-300 hover:bg-slate-800 hover:text-white cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </aside>

      {/* Mobile Header + Drawer */}
      <header className="lg:hidden sticky top-0 z-30 h-14 bg-[#0B1221] text-white border-b border-slate-800 px-4 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => navigateTo(state.profile ? "dashboard" : "onboarding")}
          className="text-base font-extrabold tracking-tight font-display whitespace-nowrap shrink-0"
        >
          PATHLY AI
        </button>
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-300 truncate max-w-[140px]">{currentViewLabel}</span>
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-expanded={mobileMenuOpen}
            aria-label="Toggle navigation menu"
            className="inline-flex items-center justify-center rounded-lg border border-slate-700 p-2 text-slate-200 hover:bg-slate-800 cursor-pointer"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </header>

      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 top-14 z-40 bg-[#0B1221] text-white p-4 flex flex-col justify-between overflow-y-auto">
          <nav className="space-y-1" aria-label="Mobile Navigation">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateTo(item.id)}
                  className={`w-full flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium cursor-pointer ${
                    isActive ? "bg-violet-700 text-white" : "text-slate-200 hover:bg-slate-900"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="border-t border-slate-800 pt-4 space-y-2">
            <button
              type="button"
              onClick={handleLoadDemo}
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-violet-700 px-4 py-2.5 text-sm font-semibold text-white cursor-pointer"
            >
              <UserCheck className="h-4 w-4" aria-hidden="true" />
              Load Demo Student Journey
            </button>
            {state.profile && (
              <button
                type="button"
                onClick={handleResetWorkspace}
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300 cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Reset Workspace
              </button>
            )}
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-h-screen">
        <div className="hidden lg:flex h-16 bg-white border-b border-slate-200 px-8 items-center justify-between gap-8 sticky top-0 z-20">
          <div className="flex items-center gap-2 text-sm text-slate-500 min-w-0">
            <span className="font-medium text-slate-900 whitespace-nowrap">PATHLY AI</span>
            <span aria-hidden="true">/</span>
            <span className="truncate">{currentViewLabel}</span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {!state.profile ? (
              <button
                type="button"
                onClick={handleLoadDemo}
                className="inline-flex items-center gap-2 rounded-lg bg-violet-700 px-4 py-2 text-xs font-semibold text-white hover:bg-violet-800 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
                Load Demo Journey
              </button>
            ) : (
              <button
                type="button"
                onClick={() => navigateTo("mentor")}
                className="inline-flex items-center gap-2 rounded-lg bg-slate-950 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                Ask AI Mentor
              </button>
            )}
          </div>
        </div>

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 sm:py-8 max-w-7xl w-full mx-auto">
          {globalError && activeView !== "onboarding" && (
            <div
              role="alert"
              className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 flex items-center justify-between gap-3"
            >
              <span>{globalError}</span>
              <button
                type="button"
                onClick={() => setGlobalError(null)}
                className="text-xs font-semibold underline shrink-0 cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          )}

          {activeView === "dashboard" && (
            <DashboardView state={state} onNavigate={navigateTo} />
          )}

          {activeView === "onboarding" && (
            <OnboardingView
              existingProfile={state.profile}
              onSubmitProfile={handleSubmitProfile}
              onLoadDemo={handleLoadDemo}
              loading={loadingDiscovery}
              errorMessage={globalError}
            />
          )}

          {activeView === "discovery" && (
            <DiscoveryView
              profile={state.profile}
              recommendations={state.recommendations}
              selectedCareerId={state.selectedCareerId}
              source={state.discoverySource}
              fallbackReason={state.discoveryFallbackReason}
              loadingDiscovery={loadingDiscovery}
              loadingRoadmapId={loadingRoadmapId}
              onRefreshDiscovery={handleRefreshDiscovery}
              onSelectCareer={handleSelectCareer}
              onGoToOnboarding={() => navigateTo("onboarding")}
            />
          )}

          {activeView === "roadmap" && (
            <RoadmapView
              roadmap={state.roadmap}
              loading={Boolean(loadingRoadmapId)}
              onToggleMilestone={handleToggleMilestone}
              onRegenerateRoadmap={handleRegenerateRoadmap}
              onAskMentorAboutProject={handleAskMentorAboutProject}
              onGoToDiscovery={() => navigateTo("discovery")}
            />
          )}

          {activeView === "daily" && (
            <DailyPlannerView
              profile={state.profile}
              careerTitle={selectedCareer?.title ?? state.roadmap?.careerTitle ?? null}
              tasks={state.dailyTasks}
              dayNumber={state.dailyDayNumber}
              focusTheme={state.dailyFocusTheme}
              source={state.dailySource}
              fallbackReason={state.dailyFallbackReason}
              loading={loadingDailyTasks}
              onToggleTask={handleToggleDailyTask}
              onGenerateTasks={handleGenerateDailyTasks}
              onGoToOnboarding={() => navigateTo("onboarding")}
              onGoToDiscovery={() => navigateTo("discovery")}
            />
          )}

          {activeView === "opportunities" && (
            <OpportunitiesView
              savedIds={state.savedOpportunityIds}
              onToggleSave={handleToggleSaveOpportunity}
              onAskMentorPrep={handleAskMentorPrep}
            />
          )}

          {activeView === "mentor" && (
            <MentorView
              profile={state.profile}
              careerTitle={selectedCareer?.title ?? state.roadmap?.careerTitle ?? null}
              roadmap={state.roadmap}
              dailyTasks={state.dailyTasks}
              messages={state.mentorMessages}
              suggestedFollowUps={suggestedFollowUps}
              loading={loadingMentor}
              errorMessage={mentorError}
              onSendMessage={(q) => handleSendMentorMessage(q, false)}
              onRetryLast={
                lastFailedMentorQuestion
                  ? () => handleSendMentorMessage(lastFailedMentorQuestion, true)
                  : null
              }
              onClearChat={handleClearMentorChat}
              onGoToOnboarding={() => navigateTo("onboarding")}
            />
          )}
        </main>
      </div>
    </div>
  );
}
