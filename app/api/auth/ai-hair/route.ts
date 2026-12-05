import type { UpstreamErrorFields } from "@/types/upstream-error";

import { NextResponse } from "next/server";

const BACKEND_URL =
  `${process.env.BACKEND_URL?.replace(/\/+$/, "") ?? ""}/aservice/api/v1/auth/hair-collections`;

// ==========================================
// GET ALL HAIR COLLECTIONS
// GET /api/auth/ai-hair
// ==========================================

export async function GET(request: Request) {
  try {
    console.log("=== Get All Hair Collections ===");

    const authorization = request.headers.get("authorization");

    if (!authorization) {
      return NextResponse.json(
        { message: "Authorization token is required" },
        { status: 401 }
      );
    }

    const backendResponse = await fetch(BACKEND_URL, {
      method: "GET",
      headers: {
        Authorization: authorization,
        Accept: "application/json",
      },
      cache: "no-store",
    });

    console.log(
      "Spring Boot response status:",
      backendResponse.status
    );

    const rawResponse = await backendResponse.text();

    console.log("Spring Boot response:", rawResponse);

    let data: UpstreamErrorFields | null;

    try {
      data = rawResponse ? JSON.parse(rawResponse) : [];
    } catch {
      data = { message: rawResponse };
    }

    if (!backendResponse.ok) {
      return NextResponse.json(
        {
          ...(typeof data === "object" && data !== null ? data : {}),
          message:
            data?.message ||
            data?.error ||
            "Failed to get hair collections",
        },
        { status: backendResponse.status }
      );
    }

    return NextResponse.json(data, {
      status: backendResponse.status,
    });
  } catch (error) {
    console.error("Get hair collections API error:", error);

    return NextResponse.json(
      {
        message:
          error instanceof Error
            ? error.message
            : "Internal server error",
      },
      { status: 500 }
    );
  }
}

// ==========================================
// CREATE HAIR COLLECTION
// POST /api/auth/ai-hair
// ==========================================

export async function POST(request: Request) {
  try {
    console.log("=== Create Hair Collection ===");

    const authorization = request.headers.get("authorization");

    if (!authorization) {
      return NextResponse.json(
        { message: "Authorization token is required" },
        { status: 401 }
      );
    }

    // Read incoming multipart request
    const incomingFormData = await request.formData();

    console.log(
      "Incoming form fields:",
      [...incomingFormData.keys()]
    );

    // Extract JSON data
    const dataPart = incomingFormData.get("data");

    if (!dataPart) {
      return NextResponse.json(
        { message: "Missing data field" },
        { status: 400 }
      );
    }

    let parsedData: unknown;

    try {
      const dataString =
        typeof dataPart === "string"
          ? dataPart
          : await dataPart.text();

      parsedData = JSON.parse(dataString);
    } catch {
      return NextResponse.json(
        { message: "The data field must contain valid JSON" },
        { status: 400 }
      );
    }

    // Extract image
    const imagePart = incomingFormData.get("image");

    if (!(imagePart instanceof File)) {
      return NextResponse.json(
        { message: "A valid image file is required" },
        { status: 400 }
      );
    }

    // Rebuild multipart request
    const outgoingFormData = new FormData();

    // Explicitly identify the data part as application/json
    const jsonBlob = new Blob(
      [JSON.stringify(parsedData)],
      { type: "application/json" }
    );

    outgoingFormData.append(
      "data",
      jsonBlob,
      "data.json"
    );

    // Preserve the uploaded image and filename
    outgoingFormData.append(
      "image",
      imagePart,
      imagePart.name
    );

    console.log("Outgoing form fields:", [
      ...outgoingFormData.keys(),
    ]);

    console.log("Image filename:", imagePart.name);
    console.log("Image MIME type:", imagePart.type);
    console.log("Image size:", imagePart.size);

    // Forward to Spring Boot
    const backendResponse = await fetch(BACKEND_URL, {
      method: "POST",
      headers: {
        Authorization: authorization,
        Accept: "application/json",
      },
      body: outgoingFormData,
      cache: "no-store",
    });

    console.log(
      "Spring Boot response status:",
      backendResponse.status
    );

    const rawResponse = await backendResponse.text();

    console.log("Spring Boot response:", rawResponse);

    let responseData: UpstreamErrorFields | null;

    try {
      responseData = rawResponse
        ? JSON.parse(rawResponse)
        : {
            message: "Hair collection created successfully",
          };
    } catch {
      responseData = { message: rawResponse };
    }

    if (!backendResponse.ok) {
      return NextResponse.json(
        {
          ...(typeof responseData === "object" &&
          responseData !== null
            ? responseData
            : {}),
          message:
            responseData?.message ||
            responseData?.error ||
            "Failed to create hair collection",
        },
        { status: backendResponse.status }
      );
    }

    return NextResponse.json(responseData, {
      status: backendResponse.status,
    });
  } catch (error) {
    console.error("Create hair collection API error:", error);

    return NextResponse.json(
      {
        message:
          error instanceof Error
            ? error.message
            : "Internal server error",
      },
      { status: 500 }
    );
  }
}
