import { AlertCircle, RefreshCw, Send, Trash2 } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import type { CareerRoadmap, DailyTask, MentorMessage, StudentProfile } from "../../shared/types.ts";

interface MentorViewProps {
  profile: StudentProfile | null;
  careerTitle: string | null;
  roadmap: CareerRoadmap | null;
  dailyTasks: DailyTask[];
  messages: MentorMessage[];
  suggestedFollowUps: string[];
  loading: boolean;
  errorMessage: string | null;
  onSendMessage: (question: string) => Promise<void>;
  onRetryLast: (() => Promise<void>) | null;
  onClearChat: () => void;
  onGoToOnboarding: () => void;
}

const DEFAULT_PROMPTS = [
  "What should I focus on in my next 2 hours of study?",
  "How do I break down my current week's project into beginner steps?",
  "Am I ready to participate in a beginner college hackathon?",
];

function FormattedMessageContent({ text }: { text: string }) {
  const blocks = text.split(/\n{2,}/);
  return (
    <div className="space-y-2.5 text-sm leading-relaxed">
      {blocks.map((block, bIdx) => {
        const lines = block.split("\n").map((l) => l.trim());
        const isBulletList = lines.every((l) => l.startsWith("- ") || l.startsWith("* "));
        if (isBulletList) {
          return (
            <ul key={bIdx} className="list-disc pl-5 space-y-1">
              {lines.map((line, lIdx) => (
                <li key={lIdx}>{line.replace(/^[-*]\s+/, "")}</li>
              ))}
            </ul>
          );
        }
        return (
          <p key={bIdx} className="whitespace-pre-line">
            {block}
          </p>
        );
      })}
    </div>
  );
}

export function MentorView({
  profile,
  careerTitle,
  roadmap,
  dailyTasks,
  messages,
  suggestedFollowUps,
  loading,
  errorMessage,
  onSendMessage,
  onRetryLast,
  onClearChat,
  onGoToOnboarding,
}: MentorViewProps) {
  const [draft, setDraft] = useState("");
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, loading]);

  if (!profile) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center max-w-xl mx-auto space-y-3">
        <h2 className="text-lg font-semibold text-slate-950">Set Up Your Profile First</h2>
        <p className="text-sm text-slate-600">
          Your AI Career Mentor tailors every response to your education stage, chosen career,
          roadmap milestones, and daily study time.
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

  const totalMilestones = roadmap
    ? roadmap.weeks.reduce((sum, w) => sum + w.milestones.length, 0)
    : 0;
  const completedMilestones = roadmap
    ? roadmap.weeks.reduce((sum, w) => sum + w.milestones.filter((m) => m.completed).length, 0)
    : 0;
  const completedTasks = dailyTasks.filter((t) => t.completed).length;

  async function submitQuestion(q: string) {
    const cleaned = q.trim();
    if (!cleaned || loading) return;
    setDraft("");
    await onSendMessage(cleaned);
  }

  function handleFormSubmit(e: FormEvent) {
    e.preventDefault();
    void submitQuestion(draft);
  }

  const quickPrompts =
    suggestedFollowUps.length > 0 ? suggestedFollowUps : DEFAULT_PROMPTS;

  return (
    <div className="max-w-4xl mx-auto space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-950 tracking-tight">AI Career Mentor</h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Context-aware guidance grounded in your profile, roadmap, and completed tasks.
          </p>
        </div>
        {messages.length > 0 && (
          <button
            type="button"
            onClick={onClearChat}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            Clear Conversation
          </button>
        )}
      </div>

      <div className="rounded-xl border border-slate-200 bg-slate-950 text-slate-200 px-4 py-3 text-xs flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="font-semibold text-white">Active Context:</span>
        <span>{profile.name}</span>
        <span aria-hidden="true">·</span>
        <span>{profile.educationLevel}</span>
        <span aria-hidden="true">·</span>
        <span>{careerTitle || "Career selection pending"}</span>
        <span aria-hidden="true">·</span>
        <span className="font-mono tabular-nums">
          {completedMilestones}/{totalMilestones} milestones
        </span>
        <span aria-hidden="true">·</span>
        <span className="font-mono tabular-nums">
          {completedTasks}/{dailyTasks.length} tasks today
        </span>
        <span aria-hidden="true">·</span>
        <span className="font-mono tabular-nums">{profile.dailyHours}h/day</span>
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="h-4 w-4 shrink-0 text-red-700 mt-0.5" aria-hidden="true" />
            <div>
              <span className="font-semibold">Live AI Mentor Error: </span>
              <span>{errorMessage}</span>
            </div>
          </div>
          {onRetryLast && (
            <button
              type="button"
              onClick={() => void onRetryLast()}
              disabled={loading}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-red-300 bg-white px-3 py-1.5 text-xs font-semibold text-red-900 hover:bg-red-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
                aria-hidden="true"
              />
              {loading ? "Retrying..." : "Retry"}
            </button>
          )}
        </div>
      )}

      <div className="rounded-xl border border-slate-200 bg-white flex flex-col min-h-[440px] max-h-[600px]">
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {messages.length === 0 ? (
            <div className="py-10 text-center space-y-3 max-w-lg mx-auto">
              <p className="text-base font-semibold text-slate-900">
                Ask anything about your path, projects, or study plan
              </p>
              <p className="text-sm text-slate-600">
                PATHLY AI Mentor already knows your branch ({profile.branch}), skill level (
                {profile.skillLevel}), and daily time budget ({profile.dailyHours} hrs).
              </p>
            </div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] rounded-xl px-4 py-3 ${
                    msg.role === "user"
                      ? "bg-slate-950 text-white"
                      : "border border-slate-200 bg-slate-50 text-slate-900"
                  }`}
                >
                  <p
                    className={`text-xs font-medium mb-1.5 ${
                      msg.role === "user" ? "text-slate-300" : "text-slate-500"
                    }`}
                  >
                    {msg.role === "user"
                      ? profile.name
                      : msg.source === "demo"
                        ? "PATHLY AI Mentor · Sample Demo"
                        : "PATHLY AI Mentor · Gemini"}
                  </p>
                  <FormattedMessageContent text={msg.content} />
                </div>
              </div>
            ))
          )}

          {loading && (
            <div className="flex justify-start" aria-busy="true">
              <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
                Thinking with your roadmap context...
              </div>
            </div>
          )}
          <div ref={endRef} />
        </div>

        <div className="border-t border-slate-200 p-4 bg-slate-50/70 space-y-3">
          <div className="flex flex-wrap gap-2">
            {quickPrompts.map((prompt) => (
              <button
                key={prompt}
                type="button"
                disabled={loading}
                onClick={() => void submitQuestion(prompt)}
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-violet-400 hover:text-violet-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600 disabled:opacity-60 cursor-pointer text-left"
              >
                {prompt}
              </button>
            ))}
          </div>

          <form onSubmit={handleFormSubmit} className="flex gap-2">
            <label htmlFor="mentor-question-input" className="sr-only">
              Ask your AI Career Mentor
            </label>
            <input
              id="mentor-question-input"
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Ask for next steps, project debugging, or skill priorities..."
              className="flex-1 rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-violet-600 focus:outline-none focus:ring-2 focus:ring-violet-600/20"
            />
            <button
              type="submit"
              disabled={loading || !draft.trim()}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-violet-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-violet-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600 disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              Send
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
