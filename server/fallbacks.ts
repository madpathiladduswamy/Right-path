import type {
  CareerRecommendation,
  CareerRoadmap,
  DailyTask,
  StudentProfile,
} from "../shared/types.ts";

export function buildFallbackRecommendations(profile: StudentProfile): CareerRecommendation[] {
  const primaryInterest = profile.interests[0] || "Software & Problem Solving";
  const secondaryInterest = profile.interests[1] || "Applied Technology";
  const skillsLower = profile.currentSkills.map((s) => s.toLowerCase());
  const hasPython = skillsLower.some((s) => s.includes("python"));
  const hasWeb = skillsLower.some((s) => s.includes("html") || s.includes("css") || s.includes("js"));

  return [
    {
      id: "ai-ml-foundations-1",
      title: `Applied ${primaryInterest} Specialist`,
      matchSummary: `Aligned with your interest in ${primaryInterest} and ${profile.educationLevel} stage.`,
      whyItFits: `With ${profile.dailyHours} hours/day in ${profile.branch}, starting from ${profile.skillLevel.toLowerCase()} foundations gives you steady weekly momentum toward real projects.`,
      requiredSkills: ["Python", "Data Structures", "Problem Solving", "Git & GitHub", "Project Documentation"],
      skillsYouHave: profile.currentSkills.slice(0, 3),
      skillsToBuild: [
        hasPython ? "Data Analysis Libraries" : "Python Fundamentals",
        "Git & GitHub",
        "Core Project Architecture",
      ],
      firstMilestone: `Complete a small beginner notebook or script focused on ${primaryInterest}.`,
      growthOutlook: "Strong long-term runway for internships, hackathons, and specialized electives.",
    },
    {
      id: "software-product-builder-2",
      title: "Software & Product Application Developer",
      matchSummary: "Practical engineering path turning ideas into usable web or CLI software.",
      whyItFits: `Building end-to-end apps complements ${profile.branch} coursework and helps you turn ${secondaryInterest} interests into portfolio demos.`,
      requiredSkills: ["TypeScript / JavaScript", "React", "APIs & Backend Basics", "Testing", "Git"],
      skillsYouHave: hasWeb ? ["HTML & CSS", ...profile.currentSkills.slice(0, 2)] : profile.currentSkills.slice(0, 2),
      skillsToBuild: ["JavaScript / TypeScript", "REST APIs", "Component Design"],
      firstMilestone: "Ship a single-page utility app that solves a real student workflow.",
      growthOutlook: "Broadest entry-level internship demand across startups and product teams.",
    },
    {
      id: "data-analytics-3",
      title: "Data Analytics & Quantitative Systems Track",
      matchSummary: "Structured path blending math, code, and decision-making from real datasets.",
      whyItFits: `Well-suited for students building analytical rigor alongside ${profile.branch} and aiming at data-driven roles.`,
      requiredSkills: ["Python / SQL", "Statistics", "Data Visualization", "Spreadsheet Modeling"],
      skillsYouHave: profile.currentSkills.slice(0, 2),
      skillsToBuild: ["SQL Queries", "Exploratory Analysis", "Clear Visual Reporting"],
      firstMilestone: "Analyze a public CSV dataset and summarize 3 clear findings.",
      growthOutlook: "Reliable foundation for data science, product analytics, and research.",
    },
  ];
}

export function buildFallbackRoadmap(
  profile: StudentProfile,
  careerTitle: string
): CareerRoadmap {
  const mins = Math.round(profile.dailyHours * 60);
  return {
    careerTitle,
    overview: `Starter 30-day fallback roadmap for ${careerTitle} calibrated to ${profile.dailyHours} hrs/day (${profile.skillLevel}). Re-run with live Gemini AI when connected for deeper personalization.`,
    dailyCommitmentMinutes: mins,
    generatedAt: new Date().toISOString(),
    source: "fallback",
    fallbackReason: "Live AI service was unavailable; showing a structured offline starter roadmap.",
    weeks: [
      {
        weekNumber: 1,
        title: "Core Tools & Language Foundations",
        theme: "Environment setup, daily coding habit, and Git basics",
        goal: `Build reliable daily fluency in core syntax and version control for ${careerTitle}.`,
        milestones: [
          { id: "w1-m1", title: "Set up local editor, runtime, and GitHub repository", completed: false },
          { id: "w1-m2", title: "Complete 12 foundational syntax and logic exercises", completed: false },
          { id: "w1-m3", title: "Write and document a small utility script", completed: false },
        ],
        resources: [
          {
            title: "Official Language Getting Started Guide",
            type: "Documentation",
            provider: "Official Docs",
            estimatedMinutes: 60,
          },
          {
            title: "Git & GitHub Beginner Workflow",
            type: "Article",
            provider: "GitHub Docs",
            estimatedMinutes: 45,
          },
        ],
        project: {
          title: "Daily Study Tracker CLI",
          description: "Create a small script that logs study minutes and prints a weekly summary.",
          deliverable: "Working script pushed to GitHub with a clear README.",
        },
      },
      {
        weekNumber: 2,
        title: "Structured Data & Problem Solving",
        theme: "Working cleanly with datasets, APIs, or structured inputs",
        goal: "Move from isolated syntax to transforming real inputs and handling edge cases.",
        milestones: [
          { id: "w2-m1", title: "Practice parsing JSON/CSV inputs and handling missing values", completed: false },
          { id: "w2-m2", title: "Build 3 modular helper functions with basic validation", completed: false },
          { id: "w2-m3", title: "Summarize findings or outputs in clean Markdown", completed: false },
        ],
        resources: [
          {
            title: "Structured Data & File I/O Practice",
            type: "Practice",
            provider: "Kaggle Learn / MDN",
            estimatedMinutes: 90,
          },
        ],
        project: {
          title: "Real Dataset Explorer",
          description: "Inspect a public dataset relevant to your interests and generate summary insights.",
          deliverable: "Clean notebook or report with 3 documented takeaways.",
        },
      },
      {
        weekNumber: 3,
        title: `Applied ${careerTitle} Building Blocks`,
        theme: "Core domain concepts and baseline workflows",
        goal: `Apply core domain techniques for ${careerTitle} in a guided mini-build.`,
        milestones: [
          { id: "w3-m1", title: "Study core domain concepts and evaluate trade-offs", completed: false },
          { id: "w3-m2", title: "Implement a working baseline prototype", completed: false },
          { id: "w3-m3", title: "Test edge cases and record accuracy or reliability notes", completed: false },
        ],
        resources: [
          {
            title: `${careerTitle} Beginner Track`,
            type: "Course",
            provider: "OpenCourseWare / Official Docs",
            estimatedMinutes: 120,
          },
        ],
        project: {
          title: "Baseline Domain Prototype",
          description: `Build a focused single-feature prototype demonstrating core ${careerTitle} skills.`,
          deliverable: "Tested prototype with documented results and limitations.",
        },
      },
      {
        weekNumber: 4,
        title: "Portfolio Polish & Demo Readiness",
        theme: "Shipping, documenting, and presenting your work",
        goal: "Turn your 30-day work into a portfolio-ready repository and demo.",
        milestones: [
          { id: "w4-m1", title: "Refactor code into clean modules and add setup instructions", completed: false },
          { id: "w4-m2", title: "Write problem statement, architecture, and next-step notes", completed: false },
          { id: "w4-m3", title: "Practice a 2-minute explanation of what you built", completed: false },
        ],
        resources: [
          {
            title: "Technical Portfolio & README Checklist",
            type: "Article",
            provider: "Open Source Guides",
            estimatedMinutes: 40,
          },
        ],
        project: {
          title: "Capstone 30-Day Showcase",
          description: "Package your Week 3 prototype with clean UX, README documentation, and demo notes.",
          deliverable: "Portfolio-ready GitHub repository and short demo walkthrough.",
        },
      },
    ],
  };
}

export function buildFallbackDailyTasks(
  profile: StudentProfile,
  careerTitle: string,
  dayNumber: number
): { focusTheme: string; tasks: DailyTask[] } {
  const totalMins = Math.max(30, Math.round(profile.dailyHours * 60));
  const learnMins = Math.round(totalMins * 0.4);
  const buildMins = Math.round(totalMins * 0.4);
  const reflectMins = Math.max(15, totalMins - learnMins - buildMins);

  return {
    focusTheme: `Day ${dayNumber} Offline Starter Plan · ${careerTitle}`,
    tasks: [
      {
        id: `fallback-task-${dayNumber}-1`,
        title: `Focused concept study for ${careerTitle}`,
        description: `Review one core concept from your current roadmap week and write 3 concise notes in your own words.`,
        durationMinutes: learnMins,
        category: "Learn",
        completed: false,
      },
      {
        id: `fallback-task-${dayNumber}-2`,
        title: "Hands-on coding or mini-project exercise",
        description: `Apply today's concept in a small code snippet or notebook step aligned with your ${profile.skillLevel.toLowerCase()} level.`,
        durationMinutes: buildMins,
        category: "Build",
        completed: false,
      },
      {
        id: `fallback-task-${dayNumber}-3`,
        title: "Review, commit, and plan tomorrow's first step",
        description: "Test what you wrote, commit progress to GitHub or notes, and jot down one blocker or win.",
        durationMinutes: reflectMins,
        category: "Reflect",
        completed: false,
      },
    ],
  };
}

export function buildFallbackMentorReply(
  profile: StudentProfile,
  careerTitle: string,
  question: string,
  completedMilestones: number,
  totalMilestones: number
): { reply: string; suggestedFollowUps: string[] } {
  return {
    reply: `I could not reach the live Gemini AI mentor right now, so here is a structured guide based on your saved profile (${profile.educationLevel}, ${profile.dailyHours} hrs/day, targeting ${careerTitle}):\n\n- Progress snapshot: You have completed ${completedMilestones} of ${totalMilestones} roadmap milestones.\n- For your question ("${question.slice(0, 120)}"): Focus your next ${Math.round(profile.dailyHours * 60)}-minute block on 40% concept clarity and 60% hands-on building on your current week's milestone.\n- Next concrete action: Pick one unfinished milestone in your active week, break it into a 30-minute deliverable, and verify it works before moving on.\n\nClick "Retry" once the AI connection is active for a tailored Gemini response.`,
    suggestedFollowUps: [
      "Break down my next milestone into 30-minute steps",
      "What beginner mistake should I avoid this week?",
      "How do I turn this week's project into a portfolio piece?",
    ],
  };
}
