import { NextRequest, NextResponse } from "next/server";

type Context = { params: Promise<{ id: string }> };
const fields = new Set(["name", "description", "email", "phoneNumber", "website",
  "address", "city", "state", "country", "postalCode"]);
const headers = { "Cache-Control": "private, no-store" };
function fail(status: number, message: string) {
  return NextResponse.json({ message }, { status, headers });
}

async function forward(req: NextRequest, ctx: Context, method: "GET" | "PUT") {
  const { id } = await ctx.params;
  if (!/^[1-9]\d*$/.test(id) || !Number.isSafeInteger(Number(id))) return fail(400, "Invalid salon ID.");
  const auth = req.headers.get("authorization")?.trim();
  if (!auth || !/^Bearer \S+$/i.test(auth)) return fail(401, "Please sign in again.");
  const base = process.env.BACKEND_URL?.trim().replace(/\/+$/, "");
  if (!base) return fail(503, "The backend address is missing.");
  let body: string | undefined;
  if (method === "PUT") {
    const changes = await req.json().catch(() => null);
    if (!changes || typeof changes !== "object" || Array.isArray(changes) ||
        !Object.keys(changes).length || Object.entries(changes).some(([k,v]) =>
          !fields.has(k) || typeof v !== "string")) return fail(400, "Invalid salon fields.");
    body = JSON.stringify(changes);
  }
  try {
    const res = await fetch(base + "/bservice/api/v1/auth/business/salons/" + id + "/admin-profile", {
      method, body, cache: "no-store", redirect: "error", signal: AbortSignal.timeout(20000),
      headers: { Authorization: auth, Accept: "application/json", "Content-Type": "application/json" },
    });
    if (!res.ok) {
      const messages: Record<number, string> = {
        400: "Check the contact details, website and field lengths.",
        401: "Your admin session expired. Sign in again.",
        403: "Super-admin permission is required.",
        404: "Salon or admin profile endpoint not found.",
        409: "The change conflicts with an existing record.",
      };
      return fail(res.status, messages[res.status] || "Business service returned HTTP " + res.status + ".");
    }
    if (method === "PUT" && res.status === 204) return NextResponse.json({success:true}, {headers});
    const salon = await res.json().catch(() => null);
    if (!salon || String(salon.id) !== id || typeof salon.name !== "string")
      return fail(502, "The business service did not return the requested salon.");
    return NextResponse.json(salon, {headers});
  } catch {
    return fail(502, "Cannot reach the business service. Refresh before trying again.");
  }
}

export async function GET(req: NextRequest, ctx: Context) { return forward(req, ctx, "GET"); }
export async function PUT(req: NextRequest, ctx: Context) { return forward(req, ctx, "PUT"); }
