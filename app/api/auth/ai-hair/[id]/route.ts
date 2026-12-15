import { NextResponse } from "next/server";
import { forwardHairRequest } from "../upstream";

type Context = {
  params: Promise<{ id: string }>;
};

// =========================================================
// UPDATE HAIR COLLECTION
// =========================================================

export async function PUT(
  request: Request,
  context: Context
) {
  const { id } = await context.params;

  try {
    const data = await request.json();

    return forwardHairRequest(
      request,
      id,
      "PUT",
      "",
      JSON.stringify(data)
    );
  } catch {
    return NextResponse.json(
      { message: "Invalid collection details" },
      { status: 400 }
    );
  }
}

// =========================================================
// DELETE HAIR COLLECTION
// =========================================================

export async function DELETE(
  request: Request,
  context: Context
) {
  const { id } = await context.params;

  return forwardHairRequest(
    request,
    id,
    "DELETE"
  );
}