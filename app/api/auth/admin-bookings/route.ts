const headers = { "Cache-Control": "private, no-store" };

function fail(status: number) {
  return Response.json({ error: "Booking count unavailable" }, { status, headers });
}

export async function GET(request: Request) {
  const authorization = request.headers.get("authorization");
  if (!authorization || !/^Bearer \S+$/i.test(authorization)) return fail(401);
  const base = process.env.BACKEND_URL?.replace(/\/+$/, "");
  if (!base) return fail(503);
  try {
    const response = await fetch(base + "/aservice/api/v1/auth/admin/bookings/summary", {
      headers: { Authorization: authorization, Accept: "application/json" },
      cache: "no-store", redirect: "error", signal: AbortSignal.timeout(12000),
    });
    if (!response.ok) return fail([401, 403, 404, 429].includes(response.status) ? response.status : 502);
    const { total } = await response.json();
    if (!Number.isSafeInteger(total) || total < 0) return fail(502);
    return Response.json({ total }, { headers });
  } catch {
    return fail(502);
  }
}
