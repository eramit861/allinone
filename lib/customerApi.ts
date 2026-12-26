import { cookies } from "next/headers";
import { apiBaseUrl } from "@/lib/adminApi";

export const CUSTOMER_TOKEN_COOKIE = "sevrion_customer_token";

export async function customerToken() {
  const store = await cookies();
  return store.get(CUSTOMER_TOKEN_COOKIE)?.value ?? "";
}

export async function customerFetch(path: string, init: RequestInit = {}) {
  const token = await customerToken();
  const headers = new Headers(init.headers);
  headers.set("Accept", "application/json");

  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  return fetch(`${apiBaseUrl()}/api/v1${path}`, {
    ...init,
    headers,
    cache: "no-store",
  });
}
