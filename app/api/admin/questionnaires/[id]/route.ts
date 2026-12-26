import { NextResponse } from "next/server";
import { laravelFetch } from "@/lib/adminApi";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const response = await laravelFetch(`/admin/questionnaires/${id}`);
  const data = await response.json();
  return NextResponse.json(data, { status: response.status });
}
