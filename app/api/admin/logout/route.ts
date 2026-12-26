import { NextResponse } from "next/server";
import { laravelFetch, TOKEN_COOKIE } from "@/lib/adminApi";

export async function POST() {
  await laravelFetch("/auth/logout", { method: "POST" });
  const result = NextResponse.json({ ok: true });
  result.cookies.set(TOKEN_COOKIE, "", { httpOnly: true, path: "/", maxAge: 0 });
  return result;
}
