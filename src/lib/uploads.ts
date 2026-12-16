import { unlink } from "node:fs/promises";
import { isAbsolute, resolve } from "node:path";
import { prisma } from "@/lib/prisma";

export { MAX_IMAGE_UPLOAD_BYTES } from "@/lib/upload-constants";

export function getUploadDirectory(): string {
  const configuredDirectory = process.env.UPLOAD_DIR?.trim() || "./uploads";
  return isAbsolute(configuredDirectory)
    ? configuredDirectory
    : resolve(/*turbopackIgnore: true*/ process.cwd(), configuredDirectory);
}

const managedUploadPattern = /^\/api\/uploads\/([a-f0-9]{32}\.(?:jpg|png|webp))$/;

export function isManagedUploadUrl(value: string): boolean {
  return managedUploadPattern.test(value);
}

function getManagedFilename(value: string): string | null {
  return managedUploadPattern.exec(value)?.[1] ?? null;
}

export async function deleteUploadIfUnreferenced(value: string): Promise<void> {
  const filename = getManagedFilename(value);

  if (!filename) {
    return;
  }

  const [
    thumbnailReference,
    galleryReference,
    teamPhotoReference,
    articleCoverReference,
  ] = await Promise.all([
    prisma.project.findFirst({
      where: { thumbnailUrl: value },
      select: { id: true },
    }),
    prisma.projectImage.findFirst({
      where: { imageUrl: value },
      select: { id: true },
    }),
    prisma.teamMember.findFirst({
      where: { photoUrl: value },
      select: { id: true },
    }),
    prisma.article.findFirst({
      where: { coverUrl: value },
      select: { id: true },
    }),
  ]);

  if (
    thumbnailReference ||
    galleryReference ||
    teamPhotoReference ||
    articleCoverReference
  ) {
    return;
  }

  try {
    await unlink(resolve(getUploadDirectory(), filename));
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "ENOENT") {
      return;
    }

    throw error;
  }
}
