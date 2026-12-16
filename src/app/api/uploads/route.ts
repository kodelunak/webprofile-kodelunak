import { randomBytes } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { NextResponse } from "next/server";
import { getAdminUser } from "@/lib/auth/require-admin";
import { getUploadDirectory } from "@/lib/uploads";
import { detectImageType } from "@/lib/image-validation";
import { MAX_IMAGE_UPLOAD_BYTES } from "@/lib/upload-constants";

const REQUEST_OVERHEAD_BYTES = 64 * 1024;

export async function POST(request: Request) {
  const admin = await getAdminUser();

  if (!admin) {
    return NextResponse.json({ error: "Sesi admin diperlukan." }, { status: 401 });
  }

  const contentType = request.headers.get("content-type") ?? "";
  const mediaType = contentType.split(";")[0]?.trim().toLowerCase();
  if (mediaType !== "multipart/form-data") {
    return NextResponse.json(
      { error: "Kirim file sebagai multipart/form-data." },
      { status: 415 },
    );
  }

  const contentLength = request.headers.get("content-length");
  if (contentLength) {
    const requestSize = Number(contentLength);

    if (
      !Number.isSafeInteger(requestSize) ||
      requestSize > MAX_IMAGE_UPLOAD_BYTES + REQUEST_OVERHEAD_BYTES
    ) {
      return NextResponse.json(
        { error: "Ukuran upload maksimal 2 MB." },
        { status: 413 },
      );
    }
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch (error) {
    if (error instanceof TypeError) {
      return NextResponse.json({ error: "Form upload tidak valid." }, { status: 400 });
    }

    throw error;
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Pilih file gambar." }, { status: 400 });
  }

  if (file.size === 0) {
    return NextResponse.json({ error: "File gambar kosong." }, { status: 400 });
  }

  if (file.size > MAX_IMAGE_UPLOAD_BYTES) {
    return NextResponse.json(
      { error: "Ukuran upload maksimal 2 MB." },
      { status: 413 },
    );
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  if (bytes.byteLength > MAX_IMAGE_UPLOAD_BYTES) {
    return NextResponse.json(
      { error: "Ukuran upload maksimal 2 MB." },
      { status: 413 },
    );
  }

  const imageType = detectImageType(bytes);
  if (!imageType) {
    return NextResponse.json(
      { error: "File harus berupa JPG, PNG, atau WebP yang valid." },
      { status: 415 },
    );
  }

  const filename = `${randomBytes(16).toString("hex")}.${imageType.extension}`;
  const uploadDirectory = getUploadDirectory();
  await mkdir(uploadDirectory, { recursive: true });
  await writeFile(`${uploadDirectory}/${filename}`, bytes, { flag: "wx" });

  return NextResponse.json(
    {
      url: `/api/uploads/${filename}`,
      contentType: imageType.contentType,
    },
    { status: 201 },
  );
}
