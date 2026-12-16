"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth/require-admin";
import { isPrismaErrorCode } from "@/lib/prisma-errors";
import { prisma } from "@/lib/prisma";
import { deleteUploadIfUnreferenced, isManagedUploadUrl } from "@/lib/uploads";

export type ProjectActionState = {
  message?: string;
  kind?: "error" | "success";
  savedProjectId?: number;
};

const optionalIdSchema = z
  .union([z.literal(""), z.string().regex(/^[1-9]\d*$/)])
  .transform((value) => (value === "" ? undefined : Number(value)))
  .refine(
    (value) => value === undefined || (Number.isSafeInteger(value) && value <= 2147483647),
  );

const projectTextSchema = z.string().trim().min(1).max(16000);
const nullableTextSchema = z
  .string()
  .trim()
  .max(16000)
  .transform((value) => value || null);
const titleSchema = z.string().trim().min(1).max(191);
const uploadUrlSchema = z.string().refine(isManagedUploadUrl);
const nullableUploadUrlSchema = z
  .union([z.literal(""), uploadUrlSchema])
  .transform((value) => (value === "" ? null : value));
const nullableHttpUrlSchema = z
  .string()
  .trim()
  .max(2048)
  .refine((value) => {
    if (value === "") {
      return true;
    }

    try {
      const url = new URL(value);
      return (
        (url.protocol === "http:" || url.protocol === "https:") &&
        url.username === "" &&
        url.password === ""
      );
    } catch {
      return false;
    }
  })
  .transform((value) => value || null);
const checkboxSchema = z
  .union([z.literal(""), z.literal("on")])
  .transform((value) => value === "on");
const technologyIdsSchema = z.array(
  z
    .string()
    .regex(/^[1-9]\d*$/)
    .transform(Number)
    .pipe(z.number().int().min(1).max(2147483647)),
);
const sortOrderSchema = z
  .string()
  .regex(/^\d+$/)
  .transform(Number)
  .pipe(z.number().int().min(0).max(10000));

const projectSchema = z
  .object({
    id: optionalIdSchema,
    slug: z
      .string()
      .trim()
      .min(1)
      .max(191)
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    titleIdn: titleSchema,
    titleEn: titleSchema,
    summaryIdn: projectTextSchema,
    summaryEn: projectTextSchema,
    clientName: z.string().trim().max(191).transform((value) => value || null),
    problemIdn: projectTextSchema,
    problemEn: projectTextSchema,
    solutionIdn: projectTextSchema,
    solutionEn: projectTextSchema,
    resultIdn: nullableTextSchema,
    resultEn: nullableTextSchema,
    thumbnailUrl: nullableUploadUrlSchema,
    demoUrl: nullableHttpUrlSchema,
    isFeatured: checkboxSchema,
    isPublished: checkboxSchema,
    sortOrder: sortOrderSchema,
    technologyIds: technologyIdsSchema.max(100),
    galleryImageUrls: z.array(uploadUrlSchema).max(50),
    galleryCaptionsIdn: z.array(z.string().trim().max(16000)).max(50),
    galleryCaptionsEn: z.array(z.string().trim().max(16000)).max(50),
  })
  .superRefine((project, context) => {
    if (new Set(project.technologyIds).size !== project.technologyIds.length) {
      context.addIssue({
        code: "custom",
        message: "Daftar teknologi tidak valid.",
        path: ["technologyIds"],
      });
    }

    if (
      project.galleryImageUrls.length !== project.galleryCaptionsIdn.length ||
      project.galleryImageUrls.length !== project.galleryCaptionsEn.length
    ) {
      context.addIssue({
        code: "custom",
        message: "Data galeri tidak lengkap.",
        path: ["galleryImageUrls"],
      });
    }
  });

function getProjectFormData(formData: FormData) {
  return {
    id: formData.get("id") ?? "",
    slug: formData.get("slug"),
    titleIdn: formData.get("titleIdn"),
    titleEn: formData.get("titleEn"),
    summaryIdn: formData.get("summaryIdn"),
    summaryEn: formData.get("summaryEn"),
    clientName: formData.get("clientName") ?? "",
    problemIdn: formData.get("problemIdn"),
    problemEn: formData.get("problemEn"),
    solutionIdn: formData.get("solutionIdn"),
    solutionEn: formData.get("solutionEn"),
    resultIdn: formData.get("resultIdn") ?? "",
    resultEn: formData.get("resultEn") ?? "",
    thumbnailUrl: formData.get("thumbnailUrl") ?? "",
    demoUrl: formData.get("demoUrl") ?? "",
    isFeatured: formData.get("isFeatured") ?? "",
    isPublished: formData.get("isPublished") ?? "",
    sortOrder: formData.get("sortOrder"),
    technologyIds: formData.getAll("technologyIds"),
    galleryImageUrls: formData.getAll("galleryImageUrls"),
    galleryCaptionsIdn: formData.getAll("galleryCaptionsIdn"),
    galleryCaptionsEn: formData.getAll("galleryCaptionsEn"),
  };
}

function getProjectUploadUrls(project: {
  thumbnailUrl: string | null;
  images: { imageUrl: string }[];
}): string[] {
  return [
    ...(project.thumbnailUrl ? [project.thumbnailUrl] : []),
    ...project.images.map((image) => image.imageUrl),
  ];
}

async function removeUnusedUploads(urls: string[]): Promise<void> {
  await Promise.all([...new Set(urls)].map(deleteUploadIfUnreferenced));
}

export async function saveProjectAction(
  _previousState: ProjectActionState,
  formData: FormData,
): Promise<ProjectActionState> {
  await requireAdmin();

  const parsed = projectSchema.safeParse(getProjectFormData(formData));
  if (!parsed.success) {
    return {
      kind: "error",
      message: "Periksa kembali data proyek, teknologi, dan gambar yang dipilih.",
    };
  }

  const {
    id,
    technologyIds,
    galleryImageUrls,
    galleryCaptionsIdn,
    galleryCaptionsEn,
    ...projectData
  } = parsed.data;

  const selectedTechnologies = await prisma.technology.findMany({
    where: { id: { in: technologyIds } },
    select: { id: true },
  });
  if (selectedTechnologies.length !== technologyIds.length) {
    return {
      kind: "error",
      message: "Satu atau beberapa teknologi tidak tersedia. Muat ulang halaman.",
    };
  }

  const existingProject =
    id === undefined
      ? null
      : await prisma.project.findUnique({
          where: { id },
          include: { images: { select: { imageUrl: true } } },
        });

  if (id !== undefined && !existingProject) {
    return { kind: "error", message: "Proyek tidak ditemukan." };
  }

  let savedProjectId: number;
  try {
    const savedProject = await prisma.$transaction(async (transaction) => {
      const project =
        id === undefined
          ? await transaction.project.create({ data: projectData })
          : await transaction.project.update({
              where: { id },
              data: projectData,
            });

      if (id !== undefined) {
        await transaction.projectTechnology.deleteMany({ where: { projectId: id } });
        await transaction.projectImage.deleteMany({ where: { projectId: id } });
      }

      if (technologyIds.length > 0) {
        await transaction.projectTechnology.createMany({
          data: technologyIds.map((technologyId) => ({
            projectId: project.id,
            technologyId,
          })),
        });
      }

      if (galleryImageUrls.length > 0) {
        await transaction.projectImage.createMany({
          data: galleryImageUrls.map((imageUrl, index) => ({
            projectId: project.id,
            imageUrl,
            captionIdn: galleryCaptionsIdn[index] || null,
            captionEn: galleryCaptionsEn[index] || null,
            sortOrder: index,
          })),
        });
      }

      return project;
    });
    savedProjectId = savedProject.id;
  } catch (error) {
    if (isPrismaErrorCode(error, "P2002")) {
      return { kind: "error", message: "Slug proyek tersebut sudah digunakan." };
    }
    if (isPrismaErrorCode(error, "P2025")) {
      return { kind: "error", message: "Proyek tidak ditemukan." };
    }
    if (isPrismaErrorCode(error, "P2003")) {
      return {
        kind: "error",
        message: "Teknologi yang dipilih berubah. Muat ulang halaman dan coba lagi.",
      };
    }

    throw error;
  }

  revalidatePath("/admin/projects");
  revalidatePath(`/admin/projects/${savedProjectId}`);

  if (existingProject) {
    const retainedUrls = new Set([
      ...(projectData.thumbnailUrl ? [projectData.thumbnailUrl] : []),
      ...galleryImageUrls,
    ]);
    const removedUrls = getProjectUploadUrls(existingProject).filter(
      (url) => !retainedUrls.has(url),
    );
    await removeUnusedUploads(removedUrls);
  }

  return {
    kind: "success",
    message: "Proyek berhasil disimpan.",
    savedProjectId,
  };
}

const projectIdSchema = z
  .string()
  .regex(/^[1-9]\d*$/)
  .transform(Number)
  .pipe(z.number().int().min(1).max(2147483647));

export async function deleteProjectAction(
  _previousState: ProjectActionState,
  formData: FormData,
): Promise<ProjectActionState> {
  await requireAdmin();

  const parsedId = projectIdSchema.safeParse(formData.get("id"));
  if (!parsedId.success) {
    return { kind: "error", message: "ID proyek tidak valid." };
  }

  const project = await prisma.project.findUnique({
    where: { id: parsedId.data },
    include: { images: { select: { imageUrl: true } } },
  });
  if (!project) {
    return { kind: "error", message: "Proyek tidak ditemukan." };
  }

  try {
    await prisma.project.delete({ where: { id: project.id } });
  } catch (error) {
    if (isPrismaErrorCode(error, "P2025")) {
      return { kind: "error", message: "Proyek tidak ditemukan." };
    }

    throw error;
  }

  revalidatePath("/admin/projects");
  await removeUnusedUploads(getProjectUploadUrls(project));

  redirect("/admin/projects?deleted=1");
}
