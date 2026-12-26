const headers = { "Cache-Control": "private, no-store" };
function fail(status: number) {
  return Response.json({error:"Bookings unavailable"}, {status, headers});
}

export async function POST(request: Request) {
  const authorization = request.headers.get("authorization");
  if (!authorization || !/^Bearer \S+$/i.test(authorization)) return fail(401);
  const base = process.env.BACKEND_URL?.replace(/\/+$/, "");
  if (!base) return fail(503);
  const params = await request.json().catch(() => null);
  const {query, status, page} = params ?? {};
  if (typeof query !== "string" || query.length > 120 || !Number.isSafeInteger(page) ||
      page < 0 || page > 1000000 ||
      !["ALL","PENDING","CONFIRMED","CANCELLED","REJECTED","COMPLETED"].includes(status)) return fail(400);
  try {
    const res = await fetch(base + "/aservice/api/v1/auth/admin/bookings/search", {
      method: "POST", cache: "no-store", redirect: "error", signal: AbortSignal.timeout(12000),
      headers: {Authorization:authorization, "Content-Type":"application/json", Accept:"application/json"},
      body: JSON.stringify({query, status, page}),
    });
    if (!res.ok) return fail([400,401,403,404,429].includes(res.status) ? res.status : 502);
    const {matches,items} = await res.json();
    if (!Number.isSafeInteger(matches) || matches < 0 || !Array.isArray(items) || items.length > 20) return fail(502);
    return Response.json({matches,items}, {headers});
  } catch { return fail(502); }
}
