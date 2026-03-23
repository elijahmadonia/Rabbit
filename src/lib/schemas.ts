import { z } from "zod";

export const sourceTypes = ["manual", "bookmark", "browser_history", "youtube", "other"] as const;
export const suggestionStatuses = ["new", "saved", "exploring", "dismissed"] as const;
export const suggestionDepths = ["shallow", "medium", "deep"] as const;

export const createActivitySchema = z.object({
  title: z.string().min(1, "Title is required"),
  url: z.string().url().nullable().optional(),
  description: z.string().nullable().optional(),
  sourceType: z.enum(sourceTypes).default("manual"),
  tags: z.array(z.string()).optional().default([]),
  metadata: z.record(z.string(), z.unknown()).optional().default({}),
  loggedAt: z.string().optional(),
});

export const updateActivitySchema = createActivitySchema.partial();

export const activityQuerySchema = z.object({
  sourceType: z.enum(sourceTypes).optional(),
  search: z.string().optional(),
  limit: z.coerce.number().int().min(1).max(200).default(50),
  offset: z.coerce.number().int().min(0).default(0),
});

export const updateSuggestionStatusSchema = z.object({
  status: z.enum(suggestionStatuses),
});

export const claudeSuggestionSchema = z.object({
  suggestions: z.array(
    z.object({
      topic: z.string(),
      reasoning: z.string(),
      starting_resources: z.array(
        z.object({
          title: z.string(),
          url: z.string(),
          description: z.string(),
        })
      ),
      estimated_depth: z.enum(suggestionDepths),
      estimated_time: z.string(),
      interest_score: z.number().min(0).max(1),
    })
  ),
});

export type CreateActivityInput = z.infer<typeof createActivitySchema>;
export type ClaudeSuggestionOutput = z.infer<typeof claudeSuggestionSchema>;
