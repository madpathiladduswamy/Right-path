import type {
  CareerDiscoveryResponse,
  CareerRoadmap,
  DailyTask,
  DailyTasksResponse,
  MentorReplyResponse,
  StudentProfile,
} from "../../shared/types.ts";

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  const data = (await response.json().catch(() => ({}))) as T & {
    error?: string;
    details?: Record<string, string>;
  };

  if (!response.ok) {
    const detailMsg = data.details ? Object.values(data.details)[0] : undefined;
    throw new Error(detailMsg || data.error || `Request failed (${response.status})`);
  }

  return data;
}

export function fetchCareerDiscovery(profile: StudentProfile): Promise<CareerDiscoveryResponse> {
  return postJson<CareerDiscoveryResponse>("/api/career/discover", { profile });
}

export function fetchCareerRoadmap(
  profile: StudentProfile,
  careerTitle: string
): Promise<CareerRoadmap> {
  return postJson<CareerRoadmap>("/api/career/roadmap", { profile, careerTitle });
}

export function fetchDailyTasks(params: {
  profile: StudentProfile;
  careerTitle: string;
  roadmap: CareerRoadmap | null;
  dayNumber: number;
  previousTasks: DailyTask[];
}): Promise<DailyTasksResponse> {
  return postJson<DailyTasksResponse>("/api/career/daily-tasks", params);
}

export function fetchMentorReply(params: {
  profile: StudentProfile;
  careerTitle: string;
  roadmap: CareerRoadmap | null;
  dailyTasks: DailyTask[];
  question: string;
  history: { role: "user" | "assistant"; content: string }[];
}): Promise<MentorReplyResponse> {
  return postJson<MentorReplyResponse>("/api/career/mentor", params);
}
