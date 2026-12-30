import { NextResponse } from "next/server";
import { adminToken, apiBaseUrl } from "@/lib/adminApi";

export async function POST(request: Request) {
  const form = await request.formData();
  const token = await adminToken();
  const response = await fetch(`${apiBaseUrl()}/api/v1/admin/societies/import`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      Authorization: token ? `Bearer ${token}` : "",
    },
    body: form,
  });
  const data = await response.json();
  return NextResponse.json(data, { status: response.status });
}
