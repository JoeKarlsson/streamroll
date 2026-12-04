import { NextResponse } from "next/server";
import type RunwayML from "@runwayml/sdk";
import { APIConnectionError, APIConnectionTimeoutError, APIError, TaskFailedError, TaskTimedOutError } from "@runwayml/sdk";
import { kindForFailureCode, kindForHttpStatus, OUT_OF_CREDITS_MESSAGE, type ApiErrorBody, type ErrorKind } from "./generationError";

interface ClassifiedError extends ApiErrorBody {
  status: number;
}

function runwayErrorText(body: unknown): string | undefined {
  const text = (body as { error?: unknown } | null | undefined)?.error;
  return typeof text === "string" && text.trim() ? text : undefined;
}

// A 400's top-level error is just "Validation of body failed"; each issue names the field and what's wrong
// (https://docs.dev.runwayml.com/errors/troubleshooting/).
function runwayIssues(body: unknown): { field: string; message: string }[] {
  const issues = (body as { issues?: unknown } | null | undefined)?.issues;
  if (!Array.isArray(issues)) return [];
  return issues.map((i: { path?: unknown; message?: unknown }) => ({
    field: Array.isArray(i.path) && i.path.length ? i.path.join(".") : "request",
    message: typeof i.message === "string" ? i.message : "invalid",
  }));
}

/**
 * Maps a Runway SDK error to the HTTP status and kind our API returns: Runway's own 4xx passes through,
 * an upstream outage is 502, a timeout is 504, and a moderation rejection is 422.
 */
export function classifyRunwayError(e: unknown, fallbackMessage: string): ClassifiedError {
  const error = e instanceof Error ? e.message : fallbackMessage;

  if (e instanceof TaskFailedError) {
    const code = e.taskDetails.status === "FAILED" ? e.taskDetails.failureCode ?? undefined : undefined;
    const kind = kindForFailureCode(code);
    return { status: kind === "moderation" ? 422 : 502, kind, error: code ? `${error} (${code})` : error, ...(code ? { code } : {}) };
  }
  if (e instanceof TaskTimedOutError || e instanceof APIConnectionTimeoutError) {
    return { status: 504, kind: "timeout", error };
  }
  if (e instanceof APIConnectionError) return { status: 502, kind: "network", error };
  if (e instanceof APIError && e.status !== undefined) {
    // Runway's error body is {"error": "...", "docUrl": "..."} (https://docs.dev.runwayml.com/errors/errors/).
    // The SDK only looks for a `message` field, so e.message is the status plus the raw JSON; use Runway's own text.
    const runwayMessage = runwayErrorText(e.error) ?? error;
    // Runway reports an empty balance as a 400: "You do not have enough credits to run this task."
    const credits = /credit/i.test(runwayMessage) && e.status < 500;
    const kind: ErrorKind = credits ? "credits" : kindForHttpStatus(e.status);
    const issues = kind === "invalid_input" ? runwayIssues(e.error) : [];
    const fields = [...new Set(issues.map((i) => i.field))].join(",");
    // Runway's 502/503 mean it is shedding load; we pass that on as a bad gateway, keeping 504 as a timeout.
    return {
      status: e.status === 504 ? 504 : e.status >= 500 ? 502 : e.status,
      kind,
      error: credits ? OUT_OF_CREDITS_MESSAGE
        : issues.length ? `Runway refused this request: ${issues.map((i) => `${i.field}: ${i.message}`).join("; ")}`
        : runwayMessage,
      // Field names only: an issue's message can quote the prompt, and `code` goes to analytics.
      ...(fields ? { code: fields } : {}),
    };
  }
  return { status: 500, kind: "other", error };
}

export function runwayErrorResponse(e: unknown, fallbackMessage: string) {
  const { status, ...body } = classifyRunwayError(e, fallbackMessage);
  return NextResponse.json(body, { status });
}

/**
 * The key's credit balance, or null when Runway won't say. Cost snapshots must not fail a paid generation,
 * so the lookup error is logged here instead of thrown, and the UI shows the cost as unmeasured.
 */
export async function creditBalanceOrNull(client: RunwayML): Promise<number | null> {
  try {
    return (await client.organization.retrieve()).creditBalance;
  } catch (e: unknown) {
    console.warn("Runway credit balance lookup failed; this generation's cost won't be reported", e);
    return null;
  }
}
