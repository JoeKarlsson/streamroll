import { NextRequest, NextResponse } from "next/server";
import RunwayML from "@runwayml/sdk";
import { generateLogoImage, type GenerationParams } from "@/lib/runway";
import { runwayErrorResponse } from "@/lib/runwayError";

export const maxDuration = 300;

export async function POST(req: NextRequest) {
  const body = await req.json();

  if (!body.name?.trim()) {
    return NextResponse.json({ error: "Name is required" }, { status: 400 });
  }

  const apiKey = req.headers.get("x-runway-key") ?? "";
  if (!apiKey) {
    return NextResponse.json(
      { error: "No Runway API key provided. Visit /setup to add yours." },
      { status: 401 }
    );
  }

  const params: GenerationParams = {
    name: body.name.trim(),
    style: body.style ?? "cinematic",
    tagline: body.tagline,
    duration: body.duration ?? 5,
    imageModel: body.imageModel,
    treatment: body.treatment,
    primaryColor: body.primaryColor,
    customNotes: body.customNotes,
  };

  try {
    const client = new RunwayML({ apiKey, timeout: 25_000 });
    // Balance snapshots are best-effort: a failed lookup must not throw away an image already paid for
    const balance = () => client.organization.retrieve().then(r => r.creditBalance).catch(() => null);
    const [before, imageUrl] = await Promise.all([
      balance(),
      generateLogoImage(params, apiKey, body.imagePromptOverride ?? undefined),
    ]);
    const after = await balance();
    // null, not 0: an unmeasured cost must not read as a free poster
    const creditCost = before !== null && after !== null ? Math.max(0, before - after) : null;
    return NextResponse.json({ imageUrl, creditCost });
  } catch (e: unknown) {
    return runwayErrorResponse(e, "Image generation failed");
  }
}
