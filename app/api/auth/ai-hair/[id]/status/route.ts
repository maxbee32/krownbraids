import { NextResponse } from "next/server";
import { forwardHairRequest } from "../../upstream";

type Context = {
  params: Promise<{ id: string }>;
};

export async function PATCH(
  request: Request,
  context: Context
) {
  const { id } = await context.params;

  try {
    const data = await request.json();

    if (typeof data?.active !== "boolean") {
      return NextResponse.json(
        { message: "Active status must be true or false" },
        { status: 400 }
      );
    }

    return forwardHairRequest(
      request,
      id,
      "PATCH",
      "/status",
      JSON.stringify({ active: data.active })
    );
  } catch {
    return NextResponse.json(
      { message: "Invalid status request" },
      { status: 400 }
    );
  }
}