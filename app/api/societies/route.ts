import { NextResponse } from "next/server";
import { apiBaseUrl } from "@/lib/adminApi";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const response = await fetch(`${apiBaseUrl()}/api/v1/societies?${url.searchParams.toString()}`, {
    headers: { Accept: "application/json" },
    cache: "no-store",
  });
  const data = await response.json().catch(() => ({ societies: [] }));
  return NextResponse.json(data, { status: response.status });
}
