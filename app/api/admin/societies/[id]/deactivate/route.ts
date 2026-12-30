import { NextResponse } from "next/server";
import { laravelFetch } from "@/lib/adminApi";

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const response = await laravelFetch(`/admin/societies/${id}/deactivate`, { method: "POST" });
  const data = await response.json();
  return NextResponse.json(data, { status: response.status });
}
