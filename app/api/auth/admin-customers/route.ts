const headers = { "Cache-Control": "private, no-store" };
function fail(status: number) {
  return Response.json({ error: "Customer information unavailable" }, { status, headers });
}
async function proxy(request: Request, search: boolean) {
  const authorization = request.headers.get("authorization");
  if (!authorization || !/^Bearer \S+$/i.test(authorization)) return fail(401);
  const base = process.env.BACKEND_URL?.replace(/\/+$/, "");
  if (!base) return fail(503);
  let body: string | undefined;
  if (search) {
    try {
      const { query, page, status } = await request.json();
      if (typeof query !== "string" || query.length > 150 || !Number.isInteger(page) ||
          page < 0 || page > 1000000 || !["All", "Active", "Pending", "Inactive"].includes(status)) {
        return fail(400);
      }
      body = JSON.stringify({ query, page, status });
    } catch { return fail(400); }
  }
  try {
    const path = search ? "search" : "summary";
    const response = await fetch(base + "/aservice/api/v1/auth/admin/customers/" + path, {
      method: search ? "POST" : "GET",
      headers: { Authorization: authorization, Accept: "application/json", "Content-Type": "application/json" },
      body, cache: "no-store", redirect: "error", signal: AbortSignal.timeout(12000),
    });
    if (!response.ok) return fail([400,401,403,404,429].includes(response.status) ? response.status : 502);
    const data = await response.json();
    const stats = search ? data.stats : data;
    if (![stats.total, stats.active, stats.pending, stats.inactive].every(n => Number.isSafeInteger(n) && n >= 0)) return fail(502);
    if (!search) return Response.json({ total: stats.total }, { headers });
    if (!Array.isArray(data.items) || !Number.isSafeInteger(data.matches)) return fail(502);
    return Response.json(data, { headers });
  } catch { return fail(502); }
}
export function GET(request: Request) { return proxy(request, false); }
export function POST(request: Request) { return proxy(request, true); }
