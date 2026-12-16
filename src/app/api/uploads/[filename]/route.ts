import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { NextResponse } from "next/server";
import { getUploadDirectory, isManagedUploadUrl } from "@/lib/uploads";

const contentTypes = {
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
} as const;

export async function GET(
  _request: Request,
  { params }: RouteContext<"/api/uploads/[filename]">,
) {
  const { filename } = await params;
  const uploadUrl = `/api/uploads/${filename}`;

  if (!isManagedUploadUrl(uploadUrl)) {
    return NextResponse.json({ error: "Gambar tidak ditemukan." }, { status: 404 });
  }

  try {
    const file = await readFile(resolve(getUploadDirectory(), filename));
    const extension = filename.endsWith(".jpg")
      ? "jpg"
      : filename.endsWith(".png")
        ? "png"
        : "webp";

    return new Response(file, {
      headers: {
        "Cache-Control": "public, max-age=31536000, immutable",
        "Content-Length": String(file.byteLength),
        "Content-Type": contentTypes[extension],
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "ENOENT") {
      return NextResponse.json({ error: "Gambar tidak ditemukan." }, { status: 404 });
    }

    throw error;
  }
}
