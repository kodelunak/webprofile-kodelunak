"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import type { AdminActionState } from "@/lib/admin-action-state";
import { requireAdmin } from "@/lib/auth/require-admin";
import {
  optionalHttpUrlSchema,
  optionalRecordIdSchema,
  recordIdSchema,
  requiredLongTextSchema,
  requiredShortTextSchema,
  sortOrderSchema,
} from "@/lib/admin-form-validation";
import { prisma } from "@/lib/prisma";
import { isPrismaErrorCode } from "@/lib/prisma-errors";
import { deleteUploadIfUnreferenced, isManagedUploadUrl } from "@/lib/uploads";

const optionalPhotoUrlSchema = z
  .union([z.literal(""), z.string().refine(isManagedUploadUrl)])
  .transform((value) => (value === "" ? null : value));

const teamMemberSchema = z.object({
  id: optionalRecordIdSchema,
  name: requiredShortTextSchema,
  roleIdn: requiredShortTextSchema,
  roleEn: requiredShortTextSchema,
  bioIdn: requiredLongTextSchema,
  bioEn: requiredLongTextSchema,
  photoUrl: optionalPhotoUrlSchema,
  linkedinUrl: optionalHttpUrlSchema(),
  githubUrl: optionalHttpUrlSchema(),
  sortOrder: sortOrderSchema,
});

export async function saveTeamMemberAction(
  _previousState: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  await requireAdmin();

  const parsed = teamMemberSchema.safeParse({
    id: formData.get("id") ?? "",
    name: formData.get("name"),
    roleIdn: formData.get("roleIdn"),
    roleEn: formData.get("roleEn"),
    bioIdn: formData.get("bioIdn"),
    bioEn: formData.get("bioEn"),
    photoUrl: formData.get("photoUrl") ?? "",
    linkedinUrl: formData.get("linkedinUrl") ?? "",
    githubUrl: formData.get("githubUrl") ?? "",
    sortOrder: formData.get("sortOrder"),
  });
  if (!parsed.success) {
    return { kind: "error", message: "Periksa kembali data anggota tim dan tautannya." };
  }

  const { id, ...data } = parsed.data;
  const existing =
    id === undefined
      ? null
      : await prisma.teamMember.findUnique({
          where: { id },
          select: { photoUrl: true },
        });
  if (id !== undefined && !existing) {
    return { kind: "error", message: "Anggota tim tidak ditemukan." };
  }

  try {
    if (id === undefined) {
      await prisma.teamMember.create({ data });
    } else {
      await prisma.teamMember.update({ where: { id }, data });
    }
  } catch (error) {
    if (isPrismaErrorCode(error, "P2025")) {
      return { kind: "error", message: "Anggota tim tidak ditemukan." };
    }

    throw error;
  }

  revalidatePath("/admin/team");
  revalidatePath("/");
  if (existing?.photoUrl && existing.photoUrl !== data.photoUrl) {
    await deleteUploadIfUnreferenced(existing.photoUrl);
  }

  return { kind: "success", message: "Anggota tim berhasil disimpan." };
}

export async function deleteTeamMemberAction(
  _previousState: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  await requireAdmin();

  const parsedId = recordIdSchema.safeParse(formData.get("id"));
  if (!parsedId.success) {
    return { kind: "error", message: "ID anggota tim tidak valid." };
  }

  const member = await prisma.teamMember.findUnique({
    where: { id: parsedId.data },
    select: { id: true, name: true, photoUrl: true },
  });
  if (!member) {
    return { kind: "error", message: "Anggota tim tidak ditemukan." };
  }

  try {
    await prisma.teamMember.delete({ where: { id: member.id } });
  } catch (error) {
    if (isPrismaErrorCode(error, "P2025")) {
      return { kind: "error", message: "Anggota tim tidak ditemukan." };
    }

    throw error;
  }

  revalidatePath("/admin/team");
  revalidatePath("/");
  if (member.photoUrl) {
    await deleteUploadIfUnreferenced(member.photoUrl);
  }
  redirect("/admin/team?deleted=1");
}
