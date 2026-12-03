
// app/api/auth/suppliers/route.ts

import { NextResponse } from "next/server";

const BACKEND_URL =
  process.env.BACKEND_URL ||
  "https://75e6-82-36-98-104.ngrok-free.app/aservice/api/v1/auth";

export async function GET(request: Request) {
  try {
    const authHeader = request.headers.get("authorization");

    if (!authHeader) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const backendUrl = `${BACKEND_URL}/admin/suppliers`;

    console.log("=== GET SUPPLIERS API ===");
    console.log("Backend URL:", backendUrl);
    console.log("Authorization header provided:", !!authHeader);

    const response = await fetch(backendUrl, {
      method: "GET",
      headers: {
        Authorization: authHeader,
        Accept: "application/json",
        "ngrok-skip-browser-warning": "true",
      },
      cache: "no-store",
    });

    const responseText = await response.text();

    console.log("Backend status:", response.status);
    console.log("Backend response:", responseText);

    let data;

    try {
      data = responseText ? JSON.parse(responseText) : {};
    } catch {
      data = {
        message: "Backend returned a non-JSON response",
        details: responseText,
      };
    }

    return NextResponse.json(data, {
      status: response.status,
    });
  } catch (error) {
    console.error("GET /api/auth/suppliers error:", error);

    return NextResponse.json(
      { message: "Server error while retrieving suppliers" },
      { status: 500 }
    );
  }
}
