import { NextResponse } from "next/server";
import { apiBaseUrl } from "@/lib/adminApi";

export async function POST(request: Request) {
  const body = (await request.json()) as { lead?: number; email?: string; token?: string };
  const url = body.lead
    ? `${apiBaseUrl()}/api/v1/leads/${body.lead}/verify`
    : `${apiBaseUrl()}/api/v1/auth/verify`;
  const response = await fetch(url, {
    method: "POST",
    headers: { Accept: "application/json", "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await response.json().catch(() => ({
    message: "Verification failed. Please try again or request a new link.",
  }));
  return NextResponse.json(data, { status: response.status });
}
