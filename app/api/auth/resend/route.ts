import { NextResponse } from "next/server";
import { apiBaseUrl } from "@/lib/adminApi";

export async function POST(request: Request) {
  const body = (await request.json()) as { lead?: number };
  const response = await fetch(`${apiBaseUrl()}/api/v1/leads/${body.lead}/resend-verification`, {
    method: "POST",
    headers: { Accept: "application/json" },
  });
  return NextResponse.json(await response.json(), { status: response.status });
}
