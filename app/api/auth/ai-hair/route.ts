import { NextResponse } from "next/server";

const BACKEND_URL =
  `${process.env.BACKEND_URL?.replace(/\/+$/, "") ?? ""}/aservice/api/v1/auth/hair-collections`;

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

async function forwardResponse(response: Response) {
  const raw = await response.text();

  if (!response.ok) {
    return NextResponse.json(
      {
        message:
          response.status === 401
            ? "Your session has expired"
            : response.status === 403
              ? "Access denied"
              : "Hair collection request failed",
      },
      { status: response.status }
    );
  }

  if (response.status === 204) {
    return new NextResponse(null, { status: 204 });
  }

  return NextResponse.json(
    raw ? JSON.parse(raw) : null,
    {
      status: response.status,
      headers: {
        "Cache-Control": "no-store",
      },
    }
  );
}

// =========================================================
// GET ALL COLLECTIONS FOR ADMIN
// =========================================================

export async function GET(request: Request) {
  const authorization = request.headers.get("authorization");

  if (!authorization) {
    return NextResponse.json(
      { message: "Authorization token is required" },
      { status: 401 }
    );
  }

  try {
    const response = await fetch(`${BACKEND_URL}/admin`, {
      method: "GET",
      headers: {
        Authorization: authorization,
        Accept: "application/json",
      },
      cache: "no-store",
    });

    return await forwardResponse(response);
  } catch {
    return NextResponse.json(
      { message: "Unable to retrieve hair collections" },
      { status: 502 }
    );
  }
}

// =========================================================
// CREATE COLLECTION
// =========================================================

export async function POST(request: Request) {
  const authorization = request.headers.get("authorization");

  if (!authorization) {
    return NextResponse.json(
      { message: "Authorization token is required" },
      { status: 401 }
    );
  }

  try {
    const incoming = await request.formData();

    const dataPart = incoming.get("data");
    const image = incoming.get("image");

    if (!dataPart) {
      return NextResponse.json(
        { message: "Collection details are required" },
        { status: 400 }
      );
    }

    if (
      !(image instanceof File) ||
      image.size === 0 ||
      image.size > MAX_IMAGE_SIZE ||
      !image.type.startsWith("image/")
    ) {
      return NextResponse.json(
        { message: "Select a valid image up to 5MB" },
        { status: 400 }
      );
    }

    let parsedData: unknown;

    try {
      parsedData = JSON.parse(
        typeof dataPart === "string"
          ? dataPart
          : await dataPart.text()
      );
    } catch {
      return NextResponse.json(
        { message: "Invalid collection details" },
        { status: 400 }
      );
    }

    const outgoing = new FormData();

    outgoing.append(
      "data",
      new Blob([JSON.stringify(parsedData)], {
        type: "application/json",
      }),
      "data.json"
    );

    outgoing.append("image", image, image.name);

    const response = await fetch(BACKEND_URL, {
      method: "POST",
      headers: {
        Authorization: authorization,
        Accept: "application/json",
      },
      body: outgoing,
      cache: "no-store",
    });

    return await forwardResponse(response);
  } catch {
    return NextResponse.json(
      { message: "Unable to create hair collection" },
      { status: 502 }
    );
  }
}