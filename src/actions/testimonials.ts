"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import type { AdminActionState } from "@/lib/admin-action-state";
import { requireAdmin } from "@/lib/auth/require-admin";
import {
  checkboxSchema,
  optionalRecordIdSchema,
  optionalTextSchema,
  recordIdSchema,
  requiredLongTextSchema,
  requiredShortTextSchema,
  sortOrderSchema,
} from "@/lib/admin-form-validation";
import { prisma } from "@/lib/prisma";
import { isPrismaErrorCode } from "@/lib/prisma-errors";

const testimonialSchema = z.object({
  id: optionalRecordIdSchema,
  clientName: requiredShortTextSchema,
  clientRole: optionalTextSchema(),
  quoteIdn: requiredLongTextSchema,
  quoteEn: optionalTextSchema(16000),
  isPublished: checkboxSchema,
  sortOrder: sortOrderSchema,
});

export async function saveTestimonialAction(
  _previousState: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  await requireAdmin();

  const parsed = testimonialSchema.safeParse({
    id: formData.get("id") ?? "",
    clientName: formData.get("clientName"),
    clientRole: formData.get("clientRole") ?? "",
    quoteIdn: formData.get("quoteIdn"),
    quoteEn: formData.get("quoteEn") ?? "",
    isPublished: formData.get("isPublished") ?? "",
    sortOrder: formData.get("sortOrder"),
  });
  if (!parsed.success) {
    return { kind: "error", message: "Periksa kembali nama klien, kutipan, dan urutan." };
  }

  const { id, ...data } = parsed.data;
  try {
    if (id === undefined) {
      await prisma.testimonial.create({ data });
    } else {
      await prisma.testimonial.update({ where: { id }, data });
    }
  } catch (error) {
    if (isPrismaErrorCode(error, "P2025")) {
      return { kind: "error", message: "Testimoni tidak ditemukan." };
    }

    throw error;
  }

  revalidatePath("/admin/testimonials");
  revalidatePath("/");
  return { kind: "success", message: "Testimoni berhasil disimpan." };
}

export async function deleteTestimonialAction(
  _previousState: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  await requireAdmin();

  const parsedId = recordIdSchema.safeParse(formData.get("id"));
  if (!parsedId.success) {
    return { kind: "error", message: "ID testimoni tidak valid." };
  }

  try {
    await prisma.testimonial.delete({ where: { id: parsedId.data } });
  } catch (error) {
    if (isPrismaErrorCode(error, "P2025")) {
      return { kind: "error", message: "Testimoni tidak ditemukan." };
    }

    throw error;
  }

  revalidatePath("/admin/testimonials");
  revalidatePath("/");
  redirect("/admin/testimonials?deleted=1");
}
