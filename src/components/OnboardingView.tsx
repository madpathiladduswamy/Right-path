import { ArrowRight, Check, Plus, Sparkles, UserCheck, X } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { DEMO_PROFILE } from "../../shared/demoData.ts";
import type { EducationLevel, SkillLevel, StudentProfile } from "../../shared/types.ts";
import {
  EDUCATION_LEVELS,
  SKILL_LEVELS,
  validateStudentProfile,
} from "../../shared/validation.ts";

interface OnboardingViewProps {
  existingProfile: StudentProfile | null;
  onSubmitProfile: (profile: StudentProfile) => Promise<void>;
  onLoadDemo: () => void;
  loading: boolean;
  errorMessage: string | null;
}

const SUGGESTED_INTERESTS = [
  "Artificial Intelligence",
  "Machine Learning",
  "Web Development",
  "Data Science",
  "Cybersecurity",
  "Cloud & DevOps",
  "UI/UX Design",
  "Robotics & IoT",
  "Competitive Coding",
];

const SUGGESTED_SKILLS = [
  "Basic Python",
  "C / C++",
  "HTML & CSS",
  "JavaScript",
  "Java",
  "SQL",
  "Git & GitHub",
  "Excel / Sheets",
  "Logic & Math Basics",
];

const DAILY_HOUR_OPTIONS = [1, 1.5, 2, 3, 4];

export function OnboardingView({
  existingProfile,
  onSubmitProfile,
  onLoadDemo,
  loading,
  errorMessage,
}: OnboardingViewProps) {
  const initial = existingProfile ?? {
    name: "",
    educationLevel: "1st Year Engineering / College" as EducationLevel,
    branch: "",
    skillLevel: "Beginner" as SkillLevel,
    interests: [],
    currentSkills: [],
    careerGoal: "",
    dailyHours: 2,
  };

  const [name, setName] = useState(initial.name);
  const [educationLevel, setEducationLevel] = useState<EducationLevel>(initial.educationLevel);
  const [branch, setBranch] = useState(initial.branch);
  const [skillLevel, setSkillLevel] = useState<SkillLevel>(initial.skillLevel);
  const [interests, setInterests] = useState<string[]>(initial.interests);
  const [currentSkills, setCurrentSkills] = useState<string[]>(initial.currentSkills);
  const [careerGoal, setCareerGoal] = useState(initial.careerGoal);
  const [dailyHours, setDailyHours] = useState<number>(initial.dailyHours);

  const [customInterest, setCustomInterest] = useState("");
  const [customSkill, setCustomSkill] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    const next = existingProfile ?? {
      name: "",
      educationLevel: "1st Year Engineering / College" as EducationLevel,
      branch: "",
      skillLevel: "Beginner" as SkillLevel,
      interests: [],
      currentSkills: [],
      careerGoal: "",
      dailyHours: 2,
    };
    setName(next.name);
    setEducationLevel(next.educationLevel);
    setBranch(next.branch);
    setSkillLevel(next.skillLevel);
    setInterests(next.interests);
    setCurrentSkills(next.currentSkills);
    setCareerGoal(next.careerGoal);
    setDailyHours(next.dailyHours);
    setCustomInterest("");
    setCustomSkill("");
    setFieldErrors({});
  }, [existingProfile]);

  function toggleItem(list: string[], setList: (next: string[]) => void, value: string) {
    const exists = list.some((item) => item.toLowerCase() === value.toLowerCase());
    if (exists) {
      setList(list.filter((item) => item.toLowerCase() !== value.toLowerCase()));
    } else if (list.length < 10) {
      setList([...list, value]);
    }
  }

  function addCustomItem(
    rawValue: string,
    clearInput: (v: string) => void,
    list: string[],
    setList: (next: string[]) => void
  ) {
    const trimmed = rawValue.trim();
    if (!trimmed) return;
    if (!list.some((item) => item.toLowerCase() === trimmed.toLowerCase())) {
      setList([...list, trimmed]);
    }
    clearInput("");
  }

  function applyDemoValues() {
    setName(DEMO_PROFILE.name);
    setEducationLevel(DEMO_PROFILE.educationLevel);
    setBranch(DEMO_PROFILE.branch);
    setSkillLevel(DEMO_PROFILE.skillLevel);
    setInterests(DEMO_PROFILE.interests);
    setCurrentSkills(DEMO_PROFILE.currentSkills);
    setCareerGoal(DEMO_PROFILE.careerGoal);
    setDailyHours(DEMO_PROFILE.dailyHours);
    setFieldErrors({});
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const candidate: StudentProfile = {
      name,
      educationLevel,
      branch,
      skillLevel,
      interests,
      currentSkills,
      careerGoal,
      dailyHours,
    };

    const result = validateStudentProfile(candidate);
    if (!result.valid || !result.profile) {
      setFieldErrors(result.errors);
      return;
    }

    setFieldErrors({});
    await onSubmitProfile(result.profile);
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <section className="rounded-xl border border-slate-200 bg-slate-950 text-white p-6 sm:p-8">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-medium text-violet-300 tracking-wide">
              PATHLY AI · Personal Career OS
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-balance">
              Don&apos;t just choose a career. Build your path.
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Share where you are in your studies and how much time you have daily. Gemini AI maps
              three clear career options, builds a realistic 30-day roadmap, and guides your daily
              execution.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row lg:flex-col gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onLoadDemo}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-violet-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
            >
              <UserCheck className="h-4 w-4" aria-hidden="true" />
              Launch Demo Journey (B.Tech CSE)
            </button>
            <button
              type="button"
              onClick={applyDemoValues}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
            >
              Prefill Form with Demo Student
            </button>
          </div>
        </div>
      </section>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 space-y-6"
      >
        <div className="border-b border-slate-200 pb-4">
          <h2 className="text-lg font-semibold text-slate-900">
            {existingProfile ? "Update Your Student Profile" : "Set Up Your Student Profile"}
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Built for Class 10, Intermediate, and college students across India. Everything saves
            locally in your browser.
          </p>
        </div>

        {errorMessage && (
          <div
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            {errorMessage}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label htmlFor="student-name" className="block text-sm font-medium text-slate-800 mb-1.5">
              Full Name
            </label>
            <input
              id="student-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Ananya Sharma"
              aria-invalid={Boolean(fieldErrors.name)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-violet-600 focus:outline-none focus:ring-2 focus:ring-violet-600/20"
            />
            {fieldErrors.name && (
              <p className="mt-1.5 text-xs text-red-700">{fieldErrors.name}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="education-level"
              className="block text-sm font-medium text-slate-800 mb-1.5"
            >
              Education Stage
            </label>
            <select
              id="education-level"
              value={educationLevel}
              onChange={(e) => setEducationLevel(e.target.value as EducationLevel)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-violet-600 focus:outline-none focus:ring-2 focus:ring-violet-600/20"
            >
              {EDUCATION_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
            {fieldErrors.educationLevel && (
              <p className="mt-1.5 text-xs text-red-700">{fieldErrors.educationLevel}</p>
            )}
          </div>

          <div>
            <label htmlFor="branch-input" className="block text-sm font-medium text-slate-800 mb-1.5">
              Branch, Stream, or Subject Focus
            </label>
            <input
              id="branch-input"
              type="text"
              value={branch}
              onChange={(e) => setBranch(e.target.value)}
              placeholder="e.g., B.Tech CSE, MPC Intermediate, Class 10 CBSE"
              aria-invalid={Boolean(fieldErrors.branch)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-violet-600 focus:outline-none focus:ring-2 focus:ring-violet-600/20"
            />
            {fieldErrors.branch && (
              <p className="mt-1.5 text-xs text-red-700">{fieldErrors.branch}</p>
            )}
          </div>

          <div>
            <span className="block text-sm font-medium text-slate-800 mb-1.5">
              Current Technical / Career Readiness Level
            </span>
            <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Skill Level">
              {SKILL_LEVELS.map((level) => {
                const active = skillLevel === level;
                return (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setSkillLevel(level)}
                    aria-pressed={active}
                    className={`rounded-lg border px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600 ${
                      active
                        ? "border-violet-700 bg-violet-50 text-violet-900"
                        : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    {level}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="custom-interest" className="text-sm font-medium text-slate-800">
              Areas of Interest (Select 1–6)
            </label>
            <span className="text-xs text-slate-500 font-mono tabular-nums">
              {interests.length} selected
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {SUGGESTED_INTERESTS.map((item) => {
              const selected = interests.some((i) => i.toLowerCase() === item.toLowerCase());
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => toggleItem(interests, setInterests, item)}
                  aria-pressed={selected}
                  className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600 ${
                    selected
                      ? "border-violet-700 bg-violet-700 text-white"
                      : "border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-slate-100"
                  }`}
                >
                  {selected && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                  {item}
                </button>
              );
            })}
          </div>

          {interests.filter(
            (i) => !SUGGESTED_INTERESTS.some((s) => s.toLowerCase() === i.toLowerCase())
          ).length > 0 && (
            <div className="flex flex-wrap gap-2 pt-1">
              {interests
                .filter(
                  (i) => !SUGGESTED_INTERESTS.some((s) => s.toLowerCase() === i.toLowerCase())
                )
                .map((custom) => (
                  <button
                    key={custom}
                    type="button"
                    onClick={() => toggleItem(interests, setInterests, custom)}
                    className="inline-flex items-center gap-1.5 rounded-md border border-violet-700 bg-violet-50 px-2.5 py-1 text-xs font-medium text-violet-900 cursor-pointer"
                  >
                    {custom}
                    <X className="h-3 w-3" aria-label={`Remove ${custom}`} />
                  </button>
                ))}
            </div>
          )}

          <div className="flex gap-2 max-w-md pt-1">
            <input
              id="custom-interest"
              type="text"
              value={customInterest}
              onChange={(e) => setCustomInterest(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addCustomItem(customInterest, setCustomInterest, interests, setInterests);
                }
              }}
              placeholder="Add another interest (e.g., FinTech, Bioinformatics)"
              className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-violet-600 focus:outline-none focus:ring-2 focus:ring-violet-600/20"
            />
            <button
              type="button"
              onClick={() =>
                addCustomItem(customInterest, setCustomInterest, interests, setInterests)
              }
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add
            </button>
          </div>
          {fieldErrors.interests && (
            <p className="text-xs text-red-700">{fieldErrors.interests}</p>
          )}
        </div>

        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="custom-skill" className="text-sm font-medium text-slate-800">
              Current Skills (Optional for complete beginners)
            </label>
            <span className="text-xs text-slate-500 font-mono tabular-nums">
              {currentSkills.length} added
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {SUGGESTED_SKILLS.map((skill) => {
              const selected = currentSkills.some((s) => s.toLowerCase() === skill.toLowerCase());
              return (
                <button
                  key={skill}
                  type="button"
                  onClick={() => toggleItem(currentSkills, setCurrentSkills, skill)}
                  aria-pressed={selected}
                  className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                    selected
                      ? "border-blue-700 bg-blue-700 text-white"
                      : "border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-slate-100"
                  }`}
                >
                  {selected && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                  {skill}
                </button>
              );
            })}
          </div>

          {currentSkills.filter(
            (s) => !SUGGESTED_SKILLS.some((k) => k.toLowerCase() === s.toLowerCase())
          ).length > 0 && (
            <div className="flex flex-wrap gap-2 pt-1">
              {currentSkills
                .filter((s) => !SUGGESTED_SKILLS.some((k) => k.toLowerCase() === s.toLowerCase()))
                .map((custom) => (
                  <button
                    key={custom}
                    type="button"
                    onClick={() => toggleItem(currentSkills, setCurrentSkills, custom)}
                    className="inline-flex items-center gap-1.5 rounded-md border border-blue-700 bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-900 cursor-pointer"
                  >
                    {custom}
                    <X className="h-3 w-3" aria-label={`Remove ${custom}`} />
                  </button>
                ))}
            </div>
          )}

          <div className="flex gap-2 max-w-md pt-1">
            <input
              id="custom-skill"
              type="text"
              value={customSkill}
              onChange={(e) => setCustomSkill(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addCustomItem(customSkill, setCustomSkill, currentSkills, setCurrentSkills);
                }
              }}
              placeholder="Add another skill (e.g., Figma, Public Speaking)"
              className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            />
            <button
              type="button"
              onClick={() =>
                addCustomItem(customSkill, setCustomSkill, currentSkills, setCurrentSkills)
              }
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="md:col-span-2">
            <label htmlFor="career-goal" className="block text-sm font-medium text-slate-800 mb-1.5">
              Your Career Goal or Question
            </label>
            <textarea
              id="career-goal"
              rows={3}
              value={careerGoal}
              onChange={(e) => setCareerGoal(e.target.value)}
              placeholder="e.g., Build strong AI/ML foundations in my first year and ship a beginner hackathon project."
              aria-invalid={Boolean(fieldErrors.careerGoal)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-violet-600 focus:outline-none focus:ring-2 focus:ring-violet-600/20"
            />
            {fieldErrors.careerGoal && (
              <p className="mt-1.5 text-xs text-red-700">{fieldErrors.careerGoal}</p>
            )}
          </div>

          <div>
            <label htmlFor="daily-hours" className="block text-sm font-medium text-slate-800 mb-1.5">
              Daily Study Time Available
            </label>
            <div className="grid grid-cols-3 gap-2 mb-2">
              {DAILY_HOUR_OPTIONS.map((hrs) => {
                const active = dailyHours === hrs;
                return (
                  <button
                    key={hrs}
                    type="button"
                    onClick={() => setDailyHours(hrs)}
                    className={`rounded-lg border px-2.5 py-2 text-xs font-medium font-mono tabular-nums transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? "border-violet-700 bg-violet-50 text-violet-900"
                        : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    {hrs}h/day
                  </button>
                );
              })}
            </div>
            <input
              id="daily-hours"
              type="number"
              step={0.5}
              min={0.5}
              max={10}
              value={dailyHours}
              onChange={(e) => setDailyHours(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono tabular-nums text-slate-900 focus:border-violet-600 focus:outline-none focus:ring-2 focus:ring-violet-600/20"
            />
            {fieldErrors.dailyHours && (
              <p className="mt-1.5 text-xs text-red-700">{fieldErrors.dailyHours}</p>
            )}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-slate-200 pt-5">
          <p className="text-xs text-slate-500 max-w-lg">
            Gemini AI will recommend 3 career paths tailored to your stage and time budget. You can
            update your profile anytime.
          </p>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-slate-950 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600 disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
          >
            <Sparkles className="h-4 w-4 text-violet-300" aria-hidden="true" />
            {loading ? "Analyzing with Gemini AI..." : "Discover My Career Paths"}
            {!loading && <ArrowRight className="h-4 w-4" aria-hidden="true" />}
          </button>
        </div>
      </form>
    </div>
  );
}
