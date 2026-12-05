import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const authorization = request.headers.get("authorization");
  if (!authorization?.startsWith("Bearer ")) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }
  const gateway = process.env.BACKEND_URL?.replace(/\/+$/, "");
  if (!gateway) return NextResponse.json({ message: "Finance service unavailable" }, { status: 503 });
  try {
    const upstream = await fetch(`${gateway}/pservice/api/v1/auth/payments/admin/transactions${request.nextUrl.search}`, {
      headers: { Authorization: authorization },
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });
    return NextResponse.json(await upstream.json().catch(() => ({ message: "Finance service unavailable" })), {
      status: upstream.status,
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    return NextResponse.json({ message: "Finance service unavailable" }, { status: 502 });
  }
}
