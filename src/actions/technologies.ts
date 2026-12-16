"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth/require-admin";
import { isPrismaErrorCode } from "@/lib/prisma-errors";
import { prisma } from "@/lib/prisma";

export type TechnologyActionState = {
  message?: string;
  kind?: "error" | "success";
};

const optionalIdSchema = z
  .union([z.literal(""), z.string().regex(/^[1-9]\d*$/)])
  .transform((value) => (value === "" ? undefined : Number(value)))
  .refine(
    (value) => value === undefined || (Number.isSafeInteger(value) && value <= 2147483647),
  );

const technologySchema = z.object({
  id: optionalIdSchema,
  name: z.string().trim().min(1).max(191),
  sortOrder: z
    .string()
    .regex(/^\d+$/)
    .transform(Number)
    .pipe(z.number().int().min(0).max(10000)),
});

export async function saveTechnologyAction(
  _previousState: TechnologyActionState,
  formData: FormData,
): Promise<TechnologyActionState> {
  await requireAdmin();

  const parsed = technologySchema.safeParse({
    id: formData.get("id") ?? "",
    name: formData.get("name"),
    sortOrder: formData.get("sortOrder"),
  });

  if (!parsed.success) {
    return { kind: "error", message: "Periksa kembali nama dan urutan teknologi." };
  }

  const { id, name, sortOrder } = parsed.data;

  try {
    if (id === undefined) {
      await prisma.technology.create({ data: { name, sortOrder } });
    } else {
      const existing = await prisma.technology.findUnique({ where: { id } });
      if (!existing) {
        return { kind: "error", message: "Teknologi tidak ditemukan." };
      }

      await prisma.technology.update({
        where: { id },
        data: { name, sortOrder },
      });
    }
  } catch (error) {
    if (isPrismaErrorCode(error, "P2002")) {
      return { kind: "error", message: "Nama teknologi tersebut sudah digunakan." };
    }

    throw error;
  }

  revalidatePath("/admin/technologies");
  revalidatePath("/admin/projects");
  return { kind: "success", message: "Teknologi berhasil disimpan." };
}

const technologyIdSchema = z
  .string()
  .regex(/^[1-9]\d*$/)
  .transform(Number)
  .pipe(z.number().int().min(1).max(2147483647));

export async function deleteTechnologyAction(
  _previousState: TechnologyActionState,
  formData: FormData,
): Promise<TechnologyActionState> {
  await requireAdmin();

  const parsedId = technologyIdSchema.safeParse(formData.get("id"));
  if (!parsedId.success) {
    return { kind: "error", message: "ID teknologi tidak valid." };
  }

  try {
    await prisma.technology.delete({ where: { id: parsedId.data } });
  } catch (error) {
    if (isPrismaErrorCode(error, "P2025")) {
      return { kind: "error", message: "Teknologi tidak ditemukan." };
    }

    throw error;
  }

  revalidatePath("/admin/technologies");
  revalidatePath("/admin/projects");
  redirect("/admin/technologies?deleted=1");
}
