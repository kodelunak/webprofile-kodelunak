"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import type { AdminActionState } from "@/lib/admin-action-state";
import {
  checkboxSchema,
  optionalRecordIdSchema,
  recordIdSchema,
  requiredLongTextSchema,
  requiredShortTextSchema,
  sortOrderSchema,
} from "@/lib/admin-form-validation";
import { isPrismaErrorCode } from "@/lib/prisma-errors";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth/require-admin";

const serviceSchema = z.object({
  id: optionalRecordIdSchema,
  titleIdn: requiredShortTextSchema,
  titleEn: requiredShortTextSchema,
  descriptionIdn: requiredLongTextSchema,
  descriptionEn: requiredLongTextSchema,
  sortOrder: sortOrderSchema,
  isPublished: checkboxSchema,
});

export async function saveServiceAction(
  _previousState: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  await requireAdmin();

  const parsed = serviceSchema.safeParse({
    id: formData.get("id") ?? "",
    titleIdn: formData.get("titleIdn"),
    titleEn: formData.get("titleEn"),
    descriptionIdn: formData.get("descriptionIdn"),
    descriptionEn: formData.get("descriptionEn"),
    sortOrder: formData.get("sortOrder"),
    isPublished: formData.get("isPublished") ?? "",
  });
  if (!parsed.success) {
    return { kind: "error", message: "Periksa kembali judul, deskripsi, dan urutan." };
  }

  const { id, ...data } = parsed.data;
  try {
    if (id === undefined) {
      await prisma.service.create({ data });
    } else {
      await prisma.service.update({ where: { id }, data });
    }
  } catch (error) {
    if (isPrismaErrorCode(error, "P2025")) {
      return { kind: "error", message: "Layanan tidak ditemukan." };
    }

    throw error;
  }

  revalidatePath("/admin/services");
  revalidatePath("/");
  return { kind: "success", message: "Layanan berhasil disimpan." };
}

export async function deleteServiceAction(
  _previousState: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  await requireAdmin();

  const parsedId = recordIdSchema.safeParse(formData.get("id"));
  if (!parsedId.success) {
    return { kind: "error", message: "ID layanan tidak valid." };
  }

  try {
    await prisma.service.delete({ where: { id: parsedId.data } });
  } catch (error) {
    if (isPrismaErrorCode(error, "P2025")) {
      return { kind: "error", message: "Layanan tidak ditemukan." };
    }

    throw error;
  }

  revalidatePath("/admin/services");
  revalidatePath("/");
  redirect("/admin/services?deleted=1");
}
