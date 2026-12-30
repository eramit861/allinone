import { NextResponse } from "next/server";
import { laravelFetch } from "@/lib/adminApi";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const response = await laravelFetch(`/admin/societies?${url.searchParams.toString()}`);
  const data = await response.json();
  return NextResponse.json(data, { status: response.status });
}

export async function POST(request: Request) {
  const body = await request.json();
  const response = await laravelFetch("/admin/societies", {
    method: "POST",
    body: JSON.stringify(body),
  });
  const data = await response.json();
  return NextResponse.json(data, { status: response.status });
}
