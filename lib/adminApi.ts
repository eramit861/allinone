import { cookies } from "next/headers";

const TOKEN_COOKIE = "sevrion_admin_token";

export function apiBaseUrl() {
  return process.env.API_URL ?? "http://127.0.0.1:8000";
}

export async function adminToken() {
  const store = await cookies();
  return store.get(TOKEN_COOKIE)?.value ?? "";
}

export async function laravelFetch(path: string, init: RequestInit = {}) {
  const token = await adminToken();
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

export { TOKEN_COOKIE };
