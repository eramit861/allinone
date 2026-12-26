import { NextResponse } from "next/server";
import { CUSTOMER_TOKEN_COOKIE, customerFetch } from "@/lib/customerApi";

export async function POST(request: Request) {
  await customerFetch("/auth/logout", { method: "POST" });
  const result = NextResponse.redirect(new URL("/login", request.url));
  result.cookies.set(CUSTOMER_TOKEN_COOKIE, "", { path: "/", maxAge: 0 });
  return result;
}
