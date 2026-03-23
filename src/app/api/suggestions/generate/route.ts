import { NextResponse } from "next/server";
import { getRecentActivitySummary, createSuggestionBatch } from "@/lib/db";
import { generateSuggestions, getPromptSummary, MODEL } from "@/lib/claude";

export async function POST() {
  const activities = getRecentActivitySummary(100);

  if (activities.length < 3) {
    return NextResponse.json(
      { error: "You need at least 3 activities before generating suggestions. Add more activity first!" },
      { status: 400 }
    );
  }

  try {
    const suggestions = await generateSuggestions(activities);
    const promptSummary = getPromptSummary(activities);

    const batchId = createSuggestionBatch(
      {
        activityCount: activities.length,
        promptSummary,
        model: MODEL,
      },
      suggestions
    );

    return NextResponse.json({ batchId, suggestions });
  } catch (err) {
    console.error("Suggestion generation failed:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to generate suggestions" },
      { status: 500 }
    );
  }
}
