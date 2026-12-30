import { NextResponse } from "next/server";
import { laravelFetch } from "@/lib/adminApi";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const body = await request.json();
  const response = await laravelFetch(`/admin/societies/${id}/merge`, {
    method: "POST",
    body: JSON.stringify(body),
  });
  const data = await response.json();
  return NextResponse.json(data, { status: response.status });
}
