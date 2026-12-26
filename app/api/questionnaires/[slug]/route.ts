import { NextResponse } from "next/server";
import { apiBaseUrl } from "@/lib/adminApi";

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug } = await context.params;
  const response = await fetch(`${apiBaseUrl()}/api/v1/questionnaires/${slug}`, {
    headers: { Accept: "application/json" },
    cache: "no-store",
  });
  const data = await response.json();
  return NextResponse.json(data, { status: response.status });
}
