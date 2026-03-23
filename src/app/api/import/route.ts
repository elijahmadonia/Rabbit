import { NextRequest, NextResponse } from "next/server";
import { createActivities, getExistingUrls } from "@/lib/db";
import { parseBookmarksHtml } from "@/lib/parsers/bookmarks";
import { parseYoutubeHistory } from "@/lib/parsers/youtube";
import type { NewActivity } from "@/types";

export async function POST(request: NextRequest) {
  const formData = await request.formData();
  const file = formData.get("file") as File | null;
  const type = formData.get("type") as string | null;

  if (!file || !type) {
    return NextResponse.json({ error: "File and type are required" }, { status: 400 });
  }

  if (!["bookmarks", "youtube"].includes(type)) {
    return NextResponse.json({ error: "Type must be 'bookmarks' or 'youtube'" }, { status: 400 });
  }

  const content = await file.text();
  let activities: NewActivity[];

  try {
    if (type === "bookmarks") {
      activities = parseBookmarksHtml(content);
    } else {
      activities = parseYoutubeHistory(content);
    }
  } catch (err) {
    return NextResponse.json(
      { error: `Failed to parse file: ${err instanceof Error ? err.message : "Unknown error"}` },
      { status: 400 }
    );
  }

  if (activities.length === 0) {
    return NextResponse.json({ imported: 0, duplicates: 0 });
  }

  // Deduplicate by URL
  const urls = activities.map((a) => a.url).filter(Boolean) as string[];
  const existing = getExistingUrls(urls);
  const unique = activities.filter((a) => !a.url || !existing.has(a.url));
  const duplicates = activities.length - unique.length;

  const imported = unique.length > 0 ? createActivities(unique) : 0;

  return NextResponse.json({ imported, duplicates });
}
