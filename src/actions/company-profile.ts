"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { AdminActionState } from "@/lib/admin-action-state";
import { requireAdmin } from "@/lib/auth/require-admin";
import {
  optionalEmailSchema,
  optionalHttpUrlSchema,
  optionalTextSchema,
  requiredShortTextSchema,
} from "@/lib/admin-form-validation";
import { prisma } from "@/lib/prisma";

const companyProfileSchema = z.object({
  name: requiredShortTextSchema,
  headlineIdn: optionalTextSchema(),
  headlineEn: optionalTextSchema(),
  subheadlineIdn: optionalTextSchema(),
  subheadlineEn: optionalTextSchema(),
  email: optionalEmailSchema,
  whatsapp: optionalTextSchema(),
  instagramUrl: optionalHttpUrlSchema(),
  linkedinUrl: optionalHttpUrlSchema(),
  githubUrl: optionalHttpUrlSchema(),
});

export async function saveCompanyProfileAction(
  _previousState: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  await requireAdmin();

  const parsed = companyProfileSchema.safeParse({
    name: formData.get("name"),
    headlineIdn: formData.get("headlineIdn") ?? "",
    headlineEn: formData.get("headlineEn") ?? "",
    subheadlineIdn: formData.get("subheadlineIdn") ?? "",
    subheadlineEn: formData.get("subheadlineEn") ?? "",
    email: formData.get("email") ?? "",
    whatsapp: formData.get("whatsapp") ?? "",
    instagramUrl: formData.get("instagramUrl") ?? "",
    linkedinUrl: formData.get("linkedinUrl") ?? "",
    githubUrl: formData.get("githubUrl") ?? "",
  });
  if (!parsed.success) {
    return {
      kind: "error",
      message: "Nama wajib diisi; periksa juga email dan URL sosial.",
    };
  }

  await prisma.companyProfile.upsert({
    where: { id: 1 },
    create: { id: 1, ...parsed.data },
    update: parsed.data,
  });

  revalidatePath("/admin/company-profile");
  revalidatePath("/");
  return { kind: "success", message: "Profil perusahaan berhasil disimpan." };
}
