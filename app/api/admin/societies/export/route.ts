import { adminToken, apiBaseUrl } from "@/lib/adminApi";

export async function GET() {
  const token = await adminToken();
  const response = await fetch(`${apiBaseUrl()}/api/v1/admin/societies/export`, {
    headers: {
      Accept: "text/csv",
      Authorization: token ? `Bearer ${token}` : "",
    },
    cache: "no-store",
  });
  const csv = await response.text();
  return new Response(csv, {
    status: response.status,
    headers: {
      "Content-Type": "text/csv",
      "Content-Disposition": "attachment; filename=societies.csv",
    },
  });
}
