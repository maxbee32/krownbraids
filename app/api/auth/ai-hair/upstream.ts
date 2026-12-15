import { NextResponse } from "next/server";

type Method = "PUT" | "PATCH" | "POST" | "DELETE";

export async function forwardHairRequest(
  request: Request,
  id: string,
  method: Method,
  suffix = "",
  body?: FormData | string
) {
  const authorization = request.headers.get("authorization");

  if (!authorization) {
    return NextResponse.json(
      { message: "Authorization token is required" },
      { status: 401 }
    );
  }

  if (!/^[1-9]\d*$/.test(id)) {
    return NextResponse.json(
      { message: "Invalid collection ID" },
      { status: 400 }
    );
  }

  const backend = process.env.BACKEND_URL?.replace(/\/+$/, "");

  if (!backend) {
    return NextResponse.json(
      { message: "Backend is not configured" },
      { status: 503 }
    );
  }

  const headers: Record<string, string> = {
    Authorization: authorization,
    Accept: "application/json",
  };

  if (typeof body === "string") {
    headers["Content-Type"] = "application/json";
  }

  try {
    const response = await fetch(
      `${backend}/aservice/api/v1/auth/hair-collections/${id}${suffix}`,
      {
        method,
        headers,
        body,
        cache: "no-store",
      }
    );

    if (!response.ok) {
      const messages: Record<number, string> = {
        400: "Invalid collection details",
        401: "Your session has expired",
        403: "Access denied",
        404: "Hair collection not found",
        409: "Collection cannot be modified",
        413: "Image is too large",
      };

      return NextResponse.json(
        {
          message:
            messages[response.status] ??
            "Hair collection operation failed",
        },
        { status: response.status }
      );
    }

    if (response.status === 204) {
      return new NextResponse(null, { status: 204 });
    }

    return NextResponse.json(await response.json(), {
      status: response.status,
      headers: {
        "Cache-Control": "no-store",
      },
    });
  } catch {
    return NextResponse.json(
      { message: "Unable to communicate with backend" },
      { status: 502 }
    );
  }
}