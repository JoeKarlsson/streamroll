import { NextRequest, NextResponse } from "next/server";
import RunwayML from "@runwayml/sdk";
import { runwayErrorResponse } from "@/lib/runwayError";

export const maxDuration = 15;

export async function DELETE(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const taskId = searchParams.get("id");

  if (!taskId) {
    return NextResponse.json({ error: "id is required" }, { status: 400 });
  }

  const apiKey = req.headers.get("x-runway-key") ?? "";
  if (!apiKey) {
    return NextResponse.json({ error: "No Runway API key provided." }, { status: 401 });
  }

  try {
    const client = new RunwayML({ apiKey, timeout: 10_000 });
    await client.tasks.delete(taskId);
    return NextResponse.json({ cancelled: true });
  } catch (e: unknown) {
    return runwayErrorResponse(e, "Cancel failed");
  }
}
