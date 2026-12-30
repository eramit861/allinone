import { NextResponse } from "next/server";
import { laravelFetch } from "@/lib/adminApi";

export async function GET() {
  const response = await laravelFetch("/admin/societies/demand");
  const data = await response.json();
  return NextResponse.json(data, { status: response.status });
}
