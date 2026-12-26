import { NextResponse } from "next/server";
import { apiBaseUrl, TOKEN_COOKIE } from "@/lib/adminApi";

export async function POST(request: Request) {
  const body = await request.json();

  const response = await fetch(`${apiBaseUrl()}/api/v1/auth/login`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  const data = await response.json();

  if (!response.ok) {
    return NextResponse.json(
      { message: data.message ?? "Login failed.", errors: data.errors },
      { status: response.status },
    );
  }

  const result = NextResponse.json({ user: data.user });
  result.cookies.set(TOKEN_COOKIE, data.token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 12,
  });

  return result;
}
