"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import type { AdminActionState } from "@/lib/admin-action-state";
import { requireAdmin } from "@/lib/auth/require-admin";
import {
  checkboxSchema,
  optionalRecordIdSchema,
  recordIdSchema,
  requiredLongTextSchema,
  requiredShortTextSchema,
  sortOrderSchema,
} from "@/lib/admin-form-validation";
import { prisma } from "@/lib/prisma";
import { isPrismaErrorCode } from "@/lib/prisma-errors";

const faqSchema = z.object({
  id: optionalRecordIdSchema,
  questionIdn: requiredShortTextSchema,
  questionEn: requiredShortTextSchema,
  answerIdn: requiredLongTextSchema,
  answerEn: requiredLongTextSchema,
  sortOrder: sortOrderSchema,
  isPublished: checkboxSchema,
});

export async function saveFaqAction(
  _previousState: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  await requireAdmin();

  const parsed = faqSchema.safeParse({
    id: formData.get("id") ?? "",
    questionIdn: formData.get("questionIdn"),
    questionEn: formData.get("questionEn"),
    answerIdn: formData.get("answerIdn"),
    answerEn: formData.get("answerEn"),
    sortOrder: formData.get("sortOrder"),
    isPublished: formData.get("isPublished") ?? "",
  });
  if (!parsed.success) {
    return { kind: "error", message: "Periksa kembali pertanyaan, jawaban, dan urutan." };
  }

  const { id, ...data } = parsed.data;
  try {
    if (id === undefined) {
      await prisma.faq.create({ data });
    } else {
      await prisma.faq.update({ where: { id }, data });
    }
  } catch (error) {
    if (isPrismaErrorCode(error, "P2025")) {
      return { kind: "error", message: "FAQ tidak ditemukan." };
    }

    throw error;
  }

  revalidatePath("/admin/faqs");
  revalidatePath("/");
  return { kind: "success", message: "FAQ berhasil disimpan." };
}

export async function deleteFaqAction(
  _previousState: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  await requireAdmin();

  const parsedId = recordIdSchema.safeParse(formData.get("id"));
  if (!parsedId.success) {
    return { kind: "error", message: "ID FAQ tidak valid." };
  }

  try {
    await prisma.faq.delete({ where: { id: parsedId.data } });
  } catch (error) {
    if (isPrismaErrorCode(error, "P2025")) {
      return { kind: "error", message: "FAQ tidak ditemukan." };
    }

    throw error;
  }

  revalidatePath("/admin/faqs");
  revalidatePath("/");
  redirect("/admin/faqs?deleted=1");
}
