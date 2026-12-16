import { cache } from "react";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";

export const getCompanyProfile = cache(async () => {
  await connection();
  const profile = await prisma.companyProfile.findUnique({ where: { id: 1 } });
  if (!profile) {
    throw new Error("Company profile is missing.");
  }

  return profile;
});

export function whatsappHref(value: string | null) {
  if (!value || !/^\+?[\d\s().-]+$/.test(value.trim())) {
    return null;
  }

  const phone = value.replace(/\D/g, "");
  return phone ? `https://wa.me/${phone}` : null;
}

export function safeHttpUrl(value: string | null) {
  if (!value) {
    return null;
  }

  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:" ? url.href : null;
  } catch {
    return null;
  }
}
