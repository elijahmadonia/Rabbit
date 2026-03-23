import Anthropic from "@anthropic-ai/sdk";
import type { Activity, Suggestion } from "@/types";
import { claudeSuggestionSchema } from "@/lib/schemas";
import { getDomain, truncate } from "@/lib/utils";

const MODEL = "claude-sonnet-4-20250514";

function getClient(): Anthropic {
  return new Anthropic();
}

const SYSTEM_PROMPT = `You are a learning advisor that identifies patterns in someone's browsing and learning activity, then suggests fascinating "rabbit holes" they would enjoy exploring.

You look for:
- Recurring themes and deep interests
- Adjacent topics they haven't explored yet
- Deeper dives into surface-level interests
- Surprising cross-domain connections
- Emerging trends related to their interests

Respond with ONLY valid JSON matching this exact schema:
{
  "suggestions": [
    {
      "topic": "string - compelling topic title",
      "reasoning": "string - 2-3 sentences explaining why this connects to their interests",
      "starting_resources": [
        { "title": "string", "url": "string - real URL", "description": "string - one line" }
      ],
      "estimated_depth": "shallow | medium | deep",
      "estimated_time": "string - e.g. '2-3 hours', 'a weekend', 'ongoing'",
      "interest_score": 0.0 to 1.0
    }
  ]
}

Generate exactly 5 suggestions, ordered by interest_score (highest first). Make suggestions specific and actionable, not generic. Each should have 2-3 starting resources with real, working URLs.`;

function buildActivitySummary(activities: Activity[]): string {
  const grouped: Record<string, Activity[]> = {};
  for (const a of activities) {
    const key = a.sourceType;
    if (!grouped[key]) grouped[key] = [];
    grouped[key].push(a);
  }

  const parts: string[] = ["Here is my recent activity:\n"];

  for (const [source, items] of Object.entries(grouped)) {
    parts.push(`## ${source.replace("_", " ").toUpperCase()} (${items.length} items)`);
    for (const item of items.slice(0, 50)) {
      let line = `- ${truncate(item.title, 100)}`;
      if (item.url) line += ` [${getDomain(item.url)}]`;
      if (item.tags.length > 0) line += ` (${item.tags.join(", ")})`;
      if (item.description) line += ` — ${truncate(item.description, 150)}`;
      parts.push(line);
    }
    parts.push("");
  }

  parts.push(
    "Based on this activity, suggest 5 rabbit holes I would find fascinating. Look for patterns, connections, and gaps in my interests."
  );

  return parts.join("\n");
}

export async function generateSuggestions(
  activities: Activity[]
): Promise<Omit<Suggestion, "id" | "batchId" | "status" | "createdAt">[]> {
  const client = getClient();
  const userMessage = buildActivitySummary(activities);

  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 4096,
    system: SYSTEM_PROMPT,
    messages: [{ role: "user", content: userMessage }],
  });

  const text = response.content
    .filter((block) => block.type === "text")
    .map((block) => block.text)
    .join("");

  // Try to extract JSON from the response
  let jsonStr = text;
  const fenceMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (fenceMatch) {
    jsonStr = fenceMatch[1];
  }

  const parsed = claudeSuggestionSchema.safeParse(JSON.parse(jsonStr));
  if (!parsed.success) {
    throw new Error("Claude returned invalid suggestion format: " + parsed.error.message);
  }

  return parsed.data.suggestions.map((s) => ({
    topic: s.topic,
    reasoning: s.reasoning,
    startingResources: s.starting_resources,
    estimatedDepth: s.estimated_depth,
    estimatedTime: s.estimated_time,
    interestScore: s.interest_score,
  }));
}

export function getPromptSummary(activities: Activity[]): string {
  return buildActivitySummary(activities);
}

export { MODEL };
