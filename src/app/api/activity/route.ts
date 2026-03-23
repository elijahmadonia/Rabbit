import { NextRequest, NextResponse } from "next/server";
import { getAllActivities, createActivity } from "@/lib/db";
import { createActivitySchema, activityQuerySchema } from "@/lib/schemas";

export async function GET(request: NextRequest) {
  const params = Object.fromEntries(request.nextUrl.searchParams);
  const parsed = activityQuerySchema.safeParse(params);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const result = getAllActivities(parsed.data);
  return NextResponse.json(result);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const parsed = createActivitySchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const activity = createActivity(parsed.data);
  return NextResponse.json(activity, { status: 201 });
}
