import { NextResponse } from "next/server";
import { apiBaseUrl } from "@/lib/adminApi";
import { CUSTOMER_TOKEN_COOKIE } from "@/lib/customerApi";

export async function POST(request: Request) {
  const body = await request.json();
  const response = await fetch(`${apiBaseUrl()}/api/v1/auth/set-password`, {
    method: "POST",
    headers: { Accept: "application/json", "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await response.json();

  if (!response.ok) {
    return NextResponse.json(data, { status: response.status });
  }

  const result = NextResponse.json({ user: data.user, message: data.message });
  if (data.token) {
    result.cookies.set(CUSTOMER_TOKEN_COOKIE, data.token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 12,
    });
  }
  return result;
}
