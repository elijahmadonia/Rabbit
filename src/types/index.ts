export type SourceType = "manual" | "bookmark" | "browser_history" | "youtube" | "other";
export type SuggestionStatus = "new" | "saved" | "exploring" | "dismissed";
export type SuggestionDepth = "shallow" | "medium" | "deep";

export interface Activity {
  id: string;
  title: string;
  url: string | null;
  description: string | null;
  sourceType: SourceType;
  tags: string[];
  metadata: Record<string, unknown>;
  createdAt: string;
  loggedAt: string;
}

export interface NewActivity {
  title: string;
  url?: string | null;
  description?: string | null;
  sourceType: SourceType;
  tags?: string[];
  metadata?: Record<string, unknown>;
  loggedAt?: string;
}

export interface Suggestion {
  id: string;
  batchId: string;
  topic: string;
  reasoning: string;
  startingResources: Array<{ title: string; url: string; description: string }>;
  estimatedDepth: SuggestionDepth;
  estimatedTime: string;
  interestScore: number;
  status: SuggestionStatus;
  createdAt: string;
}

export interface GenerationRun {
  id: string;
  activityCount: number;
  promptSummary: string;
  model: string;
  createdAt: string;
}
