import type {
  CareerOSState,
  CareerRecommendation,
  CareerRoadmap,
  DailyTask,
  MentorMessage,
  OpportunityItem,
  StudentProfile,
} from "./types.ts";

export const CAREER_DISCOVERY_DISCLAIMER =
  "AI Career Suggestions: These paths are exploratory recommendations generated from your profile to help you plan next steps. They are not guaranteed aptitude test results or job placement outcomes.";

export const OPPORTUNITIES_DISCLAIMER =
  "Sample Curated Opportunities: The listings below are illustrative examples to help you plan projects and preparation. Typical seasons are approximate—never rely on unverified dates or links; always check official organizer websites directly.";

export const DEMO_PROFILE: StudentProfile = {
  name: "Ananya Sharma",
  educationLevel: "1st Year Engineering / College",
  branch: "B.Tech Computer Science & Engineering (CSE)",
  skillLevel: "Beginner",
  interests: ["Artificial Intelligence", "Machine Learning", "Python", "Hackathons"],
  currentSkills: ["Basic Python", "HTML & CSS", "Logic & Math Basics"],
  careerGoal:
    "Build strong AI/ML foundations in my first year and ship a beginner-friendly project for college hackathons.",
  dailyHours: 2,
};

export const DEMO_RECOMMENDATIONS: CareerRecommendation[] = [
  {
    id: "ai-ml-engineer-1",
    title: "AI / Machine Learning Engineer",
    matchSummary: "Best match for your CSE branch, Python baseline, and goal to ship AI projects.",
    whyItFits:
      "Starting in Year 1 with Python and math fundamentals gives you a multi-year runway to master data manipulation, classical ML models, and modern LLM app workflows.",
    requiredSkills: [
      "Python & NumPy",
      "Pandas & Data Cleaning",
      "Linear Algebra & Probability",
      "Scikit-Learn",
      "Git & GitHub",
      "API Integration",
    ],
    skillsYouHave: ["Basic Python", "Logic & Math Basics"],
    skillsToBuild: ["NumPy & Pandas", "Scikit-Learn", "Git & GitHub", "Model Evaluation"],
    firstMilestone: "Analyze a public CSV dataset in Python and visualize 3 clear insights.",
    growthOutlook:
      "Strong entry pathways via applied AI internships, student research labs, and hackathon prototypes.",
  },
  {
    id: "data-science-analyst-2",
    title: "Data Scientist & Analytics Engineer",
    matchSummary: "Structured path turning raw data into insights using Python and SQL.",
    whyItFits:
      "Data science builds directly on introductory Python and statistics, letting first-year students create tangible portfolio notebooks within 30 days.",
    requiredSkills: ["Python", "SQL", "Statistics", "Data Visualization", "Pandas"],
    skillsYouHave: ["Basic Python", "Logic & Math Basics"],
    skillsToBuild: ["SQL Queries", "Matplotlib / Seaborn", "Exploratory Data Analysis"],
    firstMilestone: "Write 10 SQL queries and build an exploratory notebook on student placement trends.",
    growthOutlook:
      "High versatility across product, fintech, healthcare, and analytics teams.",
  },
  {
    id: "ai-product-developer-3",
    title: "Full-Stack AI Application Developer",
    matchSummary: "Combines your HTML/CSS foundation with AI APIs to build usable web tools.",
    whyItFits:
      "If you enjoy hackathons, combining web interfaces with Python/TypeScript AI APIs lets you ship working demos fast while deepening CS fundamentals.",
    requiredSkills: ["TypeScript / JavaScript", "React", "REST APIs", "Prompt Engineering", "Git"],
    skillsYouHave: ["HTML & CSS", "Basic Python"],
    skillsToBuild: ["JavaScript Basics", "React Components", "REST APIs"],
    firstMilestone: "Build a clean 1-page web app that summarizes study notes via an API.",
    growthOutlook:
      "Ideal for hackathon wins, early freelance builds, and software engineering internships.",
  },
];

export const DEMO_ROADMAP: CareerRoadmap = {
  careerTitle: "AI / Machine Learning Engineer",
  overview:
    "A realistic 30-day beginner sprint designed for a 2-hour daily study schedule. You will move from Python data fluency to training your first supervised ML model and shipping a clean portfolio mini-project.",
  dailyCommitmentMinutes: 120,
  generatedAt: "2026-12-03T08:00:00.000Z",
  source: "demo",
  weeks: [
    {
      weekNumber: 1,
      title: "Python Fluency & Developer Workflow",
      theme: "Clean code, GitHub habits, and NumPy arrays",
      goal: "Write modular Python scripts, track work in Git, and manipulate arrays with NumPy.",
      milestones: [
        { id: "w1-m1", title: "Set up Python, VS Code / Colab, and first GitHub repo", completed: true },
        { id: "w1-m2", title: "Solve 15 beginner Python problems (loops, dicts, functions)", completed: true },
        { id: "w1-m3", title: "Practice NumPy array indexing, broadcasting, and stats", completed: false },
      ],
      resources: [
        {
          title: "Python Official Tutorial (Data Structures & Modules)",
          type: "Documentation",
          provider: "Python.org",
          estimatedMinutes: 90,
        },
        {
          title: "Kaggle Learn: Python & Intro to Programming",
          type: "Course",
          provider: "Kaggle Learn",
          estimatedMinutes: 120,
        },
      ],
      project: {
        title: "Student Study-Hours CLI Analyzer",
        description:
          "Write a Python script that reads a CSV of weekly study logs and computes averages, streaks, and subject distribution using NumPy.",
        deliverable: "GitHub repository with script, sample CSV, and a clear README.",
      },
    },
    {
      weekNumber: 2,
      title: "Data Wrangling & Exploratory Analysis",
      theme: "Pandas DataFrames and visual storytelling",
      goal: "Clean messy real-world datasets and generate readable charts with Matplotlib.",
      milestones: [
        { id: "w2-m1", title: "Master Pandas filtering, groupby, and missing-value handling", completed: false },
        { id: "w2-m2", title: "Create 4 clean charts (histograms, scatter, bar, correlation)", completed: false },
        { id: "w2-m3", title: "Document 5 data-backed observations in a notebook", completed: false },
      ],
      resources: [
        {
          title: "Kaggle Learn: Pandas & Data Visualization",
          type: "Course",
          provider: "Kaggle Learn",
          estimatedMinutes: 150,
        },
        {
          title: "Pandas 10 Minutes Guide",
          type: "Documentation",
          provider: "PyData",
          estimatedMinutes: 45,
        },
      ],
      project: {
        title: "Indian Campus Placement Dataset EDA",
        description:
          "Clean a public student skills dataset, handle missing entries, and visualize which skills correlate with interview shortlists.",
        deliverable: "Published Jupyter/Colab notebook with charts and written takeaways.",
      },
    },
    {
      weekNumber: 3,
      title: "Core Machine Learning with Scikit-Learn",
      theme: "Train/test splits, regression, classification, and metrics",
      goal: "Understand supervised learning intuition and train baseline models without overfitting.",
      milestones: [
        { id: "w3-m1", title: "Learn linear regression and decision trees conceptually", completed: false },
        { id: "w3-m2", title: "Implement train_test_split and baseline models in Scikit-Learn", completed: false },
        { id: "w3-m3", title: "Compare accuracy, precision/recall, and RMSE on 2 models", completed: false },
      ],
      resources: [
        {
          title: "Kaggle Learn: Intro to Machine Learning",
          type: "Course",
          provider: "Kaggle Learn",
          estimatedMinutes: 180,
        },
        {
          title: "Scikit-Learn Getting Started Guide",
          type: "Documentation",
          provider: "Scikit-Learn",
          estimatedMinutes: 60,
        },
      ],
      project: {
        title: "Exam Score & Study Habit Predictor",
        description:
          "Train a regression model to predict test performance from study hours and attendance, comparing linear vs tree models.",
        deliverable: "Notebook showing model evaluation metrics and error analysis.",
      },
    },
    {
      weekNumber: 4,
      title: "End-to-End Hackathon Prototype",
      theme: "Packaging an ML/AI project into a demoable tool",
      goal: "Wrap a working model or AI API into an interactive app and present it clearly.",
      milestones: [
        { id: "w4-m1", title: "Build an interactive UI around your prediction/AI workflow", completed: false },
        { id: "w4-m2", title: "Write problem statement, architecture, and limitations README", completed: false },
        { id: "w4-m3", title: "Record a 2-minute walkthrough or dry-run pitch", completed: false },
      ],
      resources: [
        {
          title: "CS50 / Fast.ai Practical Deployment Concepts",
          type: "Video",
          provider: "OpenCourseWare",
          estimatedMinutes: 90,
        },
        {
          title: "Writing Great Hackathon READMEs",
          type: "Article",
          provider: "Open Source Guides",
          estimatedMinutes: 35,
        },
      ],
      project: {
        title: "First-Year AI Study Companion Demo",
        description:
          "Combine your Python analysis skills and simple web UI to ship a complete, demo-ready hackathon starter project.",
        deliverable: "Live demo script, clean GitHub repo, and 3-slide pitch summary.",
      },
    },
  ],
};

export const DEMO_DAILY_TASKS: DailyTask[] = [
  {
    id: "demo-task-1",
    title: "Complete NumPy array slicing & math exercises",
    description:
      "Practice creating 1D and 2D arrays, computing mean/std, and filtering values without Python loops.",
    durationMinutes: 45,
    category: "Learn",
    completed: true,
  },
  {
    id: "demo-task-2",
    title: "Build CSV summary function for Study-Hours CLI",
    description:
      "Write a clean Python function that parses 7 days of study logs and prints total hours per topic.",
    durationMinutes: 50,
    category: "Build",
    completed: false,
  },
  {
    id: "demo-task-3",
    title: "Commit progress & write 3 bullet notes on takeaways",
    description:
      "Push today's code to GitHub with a clear commit message and note one bug you resolved.",
    durationMinutes: 25,
    category: "Reflect",
    completed: false,
  },
];

export const DEMO_MENTOR_MESSAGES: MentorMessage[] = [
  {
    id: "demo-msg-1",
    role: "assistant",
    content:
      "Welcome, Ananya! You are in Week 1 of your AI / Machine Learning Engineer roadmap with 2 hours/day available. You have already completed 2 of 3 Week 1 milestones and 1 of 3 tasks today.\n\nFor your remaining 75 minutes today, focus on writing the CSV summary function for your Study-Hours CLI project—avoid jumping ahead to neural networks until NumPy arrays feel natural.",
    createdAt: "2026-12-03T08:05:00.000Z",
    source: "demo",
  },
];

export const SAMPLE_OPPORTUNITIES: OpportunityItem[] = [
  {
    id: "opp-sih-prep",
    title: "National Student Innovation Hackathon (Sample)",
    organizer: "Example: National Higher Education Innovation Track",
    category: "Hackathon",
    level: "Beginner-Friendly",
    typicalSeason: "Typical season: Annual (August – November)",
    focusSkills: ["Problem Framing", "Python / Web Prototype", "Team Pitching"],
    summary:
      "Illustrative example of national college-level hackathons where first-year teams solve campus, civic, or EdTech challenges with a working prototype.",
    preparationSteps: [
      "Form a balanced 3–4 student team across coding, UI, and presentation.",
      "Build 1 small end-to-end weekend prototype before registering.",
      "Prepare a clear 4-slide problem, solution, and impact deck.",
    ],
  },
  {
    id: "opp-ai-fellowship",
    title: "Undergraduate Summer Research & AI Lab Track (Sample)",
    organizer: "Example: University & Institute Summer Fellowships",
    category: "Internship",
    level: "Intermediate",
    typicalSeason: "Typical season: Applications often open Dec – Feb",
    focusSkills: ["Python", "Linear Algebra", "Data Analysis", "Technical Writing"],
    summary:
      "Sample overview of structured undergraduate research internships at premier Indian institutes for students building strong foundations in Year 1–2.",
    preparationSteps: [
      "Maintain 2 well-documented GitHub projects with clean READMEs.",
      "Practice explaining one data analysis project in 250 words.",
      "Verify official institute portal announcements early in the semester.",
    ],
  },
  {
    id: "opp-campus-ml-workshop",
    title: "Hands-On Python & ML Weekend Bootcamp (Sample)",
    organizer: "Example: College Technical Society / Developer Club",
    category: "Workshop",
    level: "Beginner-Friendly",
    typicalSeason: "Typical season: Ongoing each semester",
    focusSkills: ["Python", "NumPy", "Pandas", "Jupyter Notebooks"],
    summary:
      "Representative campus or virtual workshop focused on moving first-year students from syntax basics to exploratory data notebooks.",
    preparationSteps: [
      "Install Python / Google Colab before the session starts.",
      "Bring one small question or dataset you want to explore.",
      "Convert workshop notes into a mini-repo the same weekend.",
    ],
  },
  {
    id: "opp-kaggle-playground",
    title: "Tabular Data Beginner Playground Series (Sample)",
    organizer: "Example: Open Data Science Community Challenges",
    category: "Competition",
    level: "Beginner-Friendly",
    typicalSeason: "Typical season: Monthly recurring practice rounds",
    focusSkills: ["Pandas", "Scikit-Learn", "Cross-Validation"],
    summary:
      "Low-pressure monthly practice competitions ideal for learning baseline modeling, feature engineering, and reading top community notebooks.",
    preparationSteps: [
      "Start with a simple baseline model before tuning hyperparameters.",
      "Read 2 top public notebooks to learn clean validation habits.",
      "Document what improved your validation score and what did not.",
    ],
  },
  {
    id: "opp-open-source-project",
    title: "Guided Student Tooling Build Sprint (Sample)",
    organizer: "Example: Open-Source Student Contributor Program",
    category: "Project",
    level: "Beginner-Friendly",
    typicalSeason: "Typical season: Semester breaks (May – July / Dec)",
    focusSkills: ["Git & GitHub", "Documentation", "Testing", "Python / TypeScript"],
    summary:
      "Example collaborative project sprint where first-year students learn pull requests, issue triage, and clean code reviews.",
    preparationSteps: [
      "Learn branching, commits, and pull requests on a personal repo first.",
      "Start by fixing documentation or writing unit tests on beginner issues.",
      "Write clear descriptions of what you tested in every pull request.",
    ],
  },
  {
    id: "opp-stem-olympiad-bridge",
    title: "Pre-Engineering & First-Year Problem Solving Cup (Sample)",
    organizer: "Example: Regional Collegiate Coding & Logic Contest",
    category: "Competition",
    level: "Beginner-Friendly",
    typicalSeason: "Typical season: Odd & Even Semester Fests",
    focusSkills: ["Algorithms", "Time Complexity", "Logical Reasoning"],
    summary:
      "Sample algorithmic thinking contest suited for Class 11–12 and 1st-year engineering students strengthening core problem-solving speed.",
    preparationSteps: [
      "Practice arrays, strings, hash maps, and basic recursion.",
      "Always test edge cases (empty inputs, duplicates, large bounds).",
      "Review one tricky problem after each contest instead of rushing quantity.",
    ],
  },
];

export function createDemoState(): CareerOSState {
  return {
    profile: DEMO_PROFILE,
    recommendations: DEMO_RECOMMENDATIONS,
    discoverySource: "demo",
    selectedCareerId: DEMO_RECOMMENDATIONS[0].id,
    roadmap: DEMO_ROADMAP,
    dailyTasks: DEMO_DAILY_TASKS,
    dailyDayNumber: 3,
    dailyFocusTheme: "NumPy Fluency & Study-Hours CLI",
    dailySource: "demo",
    completedDaysCount: 2,
    completedDayNumbers: [1, 2],
    savedOpportunityIds: ["opp-sih-prep", "opp-kaggle-playground"],
    mentorMessages: DEMO_MENTOR_MESSAGES,
    isDemoMode: true,
    lastUpdatedAt: new Date().toISOString(),
  };
}
