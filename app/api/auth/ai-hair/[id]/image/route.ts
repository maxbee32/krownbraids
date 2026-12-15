import { NextResponse } from "next/server";
import { forwardHairRequest } from "../../upstream";

type Context = {
  params: Promise<{ id: string }>;
};

export async function POST(
  request: Request,
  context: Context
) {
  const { id } = await context.params;

  try {
    const incoming = await request.formData();
    const image = incoming.get("file");

    if (
      !(image instanceof File) ||
      image.size === 0 ||
      image.size > 5 * 1024 * 1024 ||
      !image.type.startsWith("image/")
    ) {
      return NextResponse.json(
        { message: "Select a valid image up to 5MB" },
        { status: 400 }
      );
    }

    const outgoing = new FormData();

    outgoing.append("file", image, image.name);

    return forwardHairRequest(
      request,
      id,
      "POST",
      "/image",
      outgoing
    );
  } catch {
    return NextResponse.json(
      { message: "Invalid image upload" },
      { status: 400 }
    );
  }
}