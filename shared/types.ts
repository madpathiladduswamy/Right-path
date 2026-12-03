export type EducationLevel =
  | "Class 10"
  | "Intermediate (11-12)"
  | "1st Year Engineering / College"
  | "2nd-4th Year College"
  | "Graduate / Self-Taught";

export type SkillLevel = "Beginner" | "Intermediate" | "Advanced";

export interface StudentProfile {
  name: string;
  educationLevel: EducationLevel;
  branch: string;
  skillLevel: SkillLevel;
  interests: string[];
  currentSkills: string[];
  careerGoal: string;
  dailyHours: number;
}

export interface CareerRecommendation {
  id: string;
  title: string;
  matchSummary: string;
  whyItFits: string;
  requiredSkills: string[];
  skillsYouHave: string[];
  skillsToBuild: string[];
  firstMilestone: string;
  growthOutlook: string;
}

export type DataSource = "gemini" | "demo" | "fallback";

export interface CareerDiscoveryResponse {
  recommendations: CareerRecommendation[];
  disclaimer: string;
  source: DataSource;
  fallbackReason?: string;
}

export interface RoadmapMilestone {
  id: string;
  title: string;
  completed: boolean;
}

export interface RoadmapResource {
  title: string;
  type: "Course" | "Documentation" | "Practice" | "Video" | "Article";
  provider: string;
  estimatedMinutes: number;
}

export interface RoadmapProject {
  title: string;
  description: string;
  deliverable: string;
}

export interface RoadmapWeek {
  weekNumber: number;
  title: string;
  theme: string;
  goal: string;
  milestones: RoadmapMilestone[];
  resources: RoadmapResource[];
  project: RoadmapProject;
}

export interface CareerRoadmap {
  careerTitle: string;
  overview: string;
  dailyCommitmentMinutes: number;
  weeks: RoadmapWeek[];
  generatedAt: string;
  source: DataSource;
  fallbackReason?: string;
}

export interface DailyTask {
  id: string;
  title: string;
  description: string;
  durationMinutes: number;
  category: "Learn" | "Build" | "Practice" | "Reflect";
  completed: boolean;
}

export interface DailyTasksResponse {
  dayLabel: string;
  focusTheme: string;
  tasks: DailyTask[];
  source: DataSource;
  fallbackReason?: string;
}

export interface MentorMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
  source?: DataSource;
}

export interface MentorReplyResponse {
  reply: string;
  suggestedFollowUps: string[];
  source: DataSource;
  fallbackReason?: string;
}

export type OpportunityCategory =
  | "Hackathon"
  | "Internship"
  | "Workshop"
  | "Project"
  | "Competition";

export interface OpportunityItem {
  id: string;
  title: string;
  organizer: string;
  category: OpportunityCategory;
  level: "Beginner-Friendly" | "Intermediate";
  typicalSeason: string;
  focusSkills: string[];
  summary: string;
  preparationSteps: string[];
}

export interface CareerOSState {
  profile: StudentProfile | null;
  recommendations: CareerRecommendation[];
  discoverySource?: DataSource;
  discoveryFallbackReason?: string;
  selectedCareerId: string | null;
  roadmap: CareerRoadmap | null;
  dailyTasks: DailyTask[];
  dailyDayNumber: number;
  dailyFocusTheme: string;
  dailySource?: DataSource;
  dailyFallbackReason?: string;
  completedDaysCount: number;
  completedDayNumbers: number[];
  savedOpportunityIds: string[];
  mentorMessages: MentorMessage[];
  isDemoMode: boolean;
  lastUpdatedAt: string;
}
