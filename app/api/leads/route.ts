import { NextResponse } from "next/server";
import { apiBaseUrl } from "@/lib/adminApi";

export async function POST(request: Request) {
  const contentType = request.headers.get("content-type") ?? "";

  if (contentType.includes("multipart/form-data")) {
    const form = await request.formData();
    const response = await fetch(`${apiBaseUrl()}/api/v1/leads`, {
      method: "POST",
      headers: { Accept: "application/json" },
      body: form,
    });
    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  }

  const body = await request.json();
  const response = await fetch(`${apiBaseUrl()}/api/v1/leads`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
  const data = await response.json();
  return NextResponse.json(data, { status: response.status });
}
