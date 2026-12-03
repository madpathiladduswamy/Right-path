import {
  AlertCircle,
  Bookmark,
  BookmarkCheck,
  MessageSquare,
  Search,
} from "lucide-react";
import { useMemo, useState } from "react";
import { OPPORTUNITIES_DISCLAIMER, SAMPLE_OPPORTUNITIES } from "../../shared/demoData.ts";
import type { OpportunityCategory, OpportunityItem } from "../../shared/types.ts";

interface OpportunitiesViewProps {
  savedIds: string[];
  onToggleSave: (id: string) => void;
  onAskMentorPrep: (opportunity: OpportunityItem) => void;
}

const CATEGORIES: readonly ("All" | OpportunityCategory)[] = [
  "All",
  "Hackathon",
  "Internship",
  "Workshop",
  "Project",
  "Competition",
] as const;

export function OpportunitiesView({
  savedIds,
  onToggleSave,
  onAskMentorPrep,
}: OpportunitiesViewProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<"All" | OpportunityCategory>("All");
  const [selectedLevel, setSelectedLevel] = useState<"All" | "Beginner-Friendly" | "Intermediate">(
    "All"
  );
  const [savedOnly, setSavedOnly] = useState(false);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return SAMPLE_OPPORTUNITIES.filter((item) => {
      if (selectedCategory !== "All" && item.category !== selectedCategory) return false;
      if (selectedLevel !== "All" && item.level !== selectedLevel) return false;
      if (savedOnly && !savedIds.includes(item.id)) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.focusSkills.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [searchQuery, selectedCategory, selectedLevel, savedOnly, savedIds]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-950 tracking-tight">
          Opportunities Explorer
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Discover sample hackathons, internships, workshops, guided projects, and competitions to
          align your 30-day preparation.
        </p>
      </div>

      <div
        role="note"
        className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-3.5 text-sm text-amber-950"
      >
        <AlertCircle className="h-4 w-4 shrink-0 text-amber-700 mt-0.5" aria-hidden="true" />
        <p>{OPPORTUNITIES_DISCLAIMER}</p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search
              className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <label htmlFor="opp-search" className="sr-only">
              Search sample opportunities
            </label>
            <input
              id="opp-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by skill, topic, or title..."
              className="w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-violet-600 focus:outline-none focus:ring-2 focus:ring-violet-600/20"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="opp-level" className="sr-only">
              Filter by difficulty level
            </label>
            <select
              id="opp-level"
              value={selectedLevel}
              onChange={(e) =>
                setSelectedLevel(
                  e.target.value as "All" | "Beginner-Friendly" | "Intermediate"
                )
              }
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-800 focus:border-violet-600 focus:outline-none focus:ring-2 focus:ring-violet-600/20"
            >
              <option value="All">All Levels</option>
              <option value="Beginner-Friendly">Beginner-Friendly</option>
              <option value="Intermediate">Intermediate</option>
            </select>

            <button
              type="button"
              onClick={() => setSavedOnly((prev) => !prev)}
              aria-pressed={savedOnly}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                savedOnly
                  ? "border-violet-700 bg-violet-50 text-violet-900"
                  : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
              Saved Only ({savedIds.length})
            </button>
          </div>
        </div>

        <div
          role="tablist"
          aria-label="Opportunity Categories"
          className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1 w-fit"
        >
          {CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(category)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600 ${
                  active
                    ? "bg-white text-slate-950 shadow-xs"
                    : "text-slate-600 hover:text-slate-950"
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center space-y-3">
          <p className="text-sm font-medium text-slate-800">
            No sample opportunities match your current filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery("");
              setSelectedCategory("All");
              setSelectedLevel("All");
              setSavedOnly(false);
            }}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {filtered.map((item) => {
            const isSaved = savedIds.includes(item.id);
            return (
              <article
                key={item.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <p className="text-xs font-medium text-slate-500">
                        {item.category} · {item.level} · Sample Data
                      </p>
                      <h2 className="text-base font-bold text-slate-950">{item.title}</h2>
                      <p className="text-xs text-slate-500">{item.organizer}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleSave(item.id)}
                      aria-label={isSaved ? `Remove ${item.title} from saved` : `Save ${item.title}`}
                      aria-pressed={isSaved}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        isSaved
                          ? "border-violet-700 bg-violet-50 text-violet-900"
                          : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      {isSaved ? (
                        <>
                          <BookmarkCheck className="h-3.5 w-3.5" aria-hidden="true" />
                          Saved
                        </>
                      ) : (
                        <>
                          <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                          Save
                        </>
                      )}
                    </button>
                  </div>

                  <p className="text-sm text-slate-600 leading-relaxed">{item.summary}</p>

                  <div className="border-t border-slate-100 pt-3 space-y-2">
                    <p className="text-xs text-slate-700">
                      <span className="font-semibold">Cadence Note:</span> {item.typicalSeason}
                    </p>
                    <p className="text-xs text-slate-700">
                      <span className="font-semibold">Focus Skills:</span>{" "}
                      {item.focusSkills.join(" · ")}
                    </p>
                  </div>

                  <div className="border-t border-slate-100 pt-3 space-y-1.5">
                    <p className="text-xs font-semibold text-slate-800">How to Prepare</p>
                    <ul className="space-y-1 text-xs text-slate-600 list-disc pl-4">
                      {item.preparationSteps.map((step, idx) => (
                        <li key={idx}>{step}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-4 flex items-center justify-between gap-3">
                  <span className="text-xs text-slate-500">
                    Confirm dates on official organizer sites
                  </span>
                  <button
                    type="button"
                    onClick={() => onAskMentorPrep(item)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-slate-950 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                    Ask Mentor How to Prep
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
