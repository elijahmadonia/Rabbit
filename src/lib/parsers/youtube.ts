import { z } from "zod";
import type { NewActivity } from "@/types";

const youtubeEntrySchema = z.object({
  header: z.string(),
  title: z.string(),
  titleUrl: z.string().optional(),
  subtitles: z
    .array(
      z.object({
        name: z.string(),
        url: z.string().optional(),
      })
    )
    .optional()
    .default([]),
  time: z.string(),
});

const youtubeHistorySchema = z.array(youtubeEntrySchema);

export function parseYoutubeHistory(jsonStr: string): NewActivity[] {
  const parsed = JSON.parse(jsonStr);
  const result = youtubeHistorySchema.safeParse(parsed);

  if (!result.success) {
    throw new Error("Invalid YouTube history format: " + result.error.message);
  }

  return result.data
    .filter((entry) => entry.header === "YouTube" && entry.titleUrl)
    .map((entry) => {
      const title = entry.title.replace(/^Watched\s+/i, "");
      const channel = entry.subtitles?.[0]?.name || null;

      return {
        title,
        url: entry.titleUrl!,
        sourceType: "youtube" as const,
        tags: channel ? [channel] : [],
        metadata: { channel },
        loggedAt: new Date(entry.time).toISOString(),
      };
    });
}
