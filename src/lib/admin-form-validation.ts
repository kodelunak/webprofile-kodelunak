import { z } from "zod";

const maximumDatabaseId = 2147483647;

export const optionalRecordIdSchema = z
  .union([z.literal(""), z.string().regex(/^[1-9]\d*$/)])
  .transform((value) => (value === "" ? undefined : Number(value)))
  .refine(
    (value) =>
      value === undefined ||
      (Number.isSafeInteger(value) && value <= maximumDatabaseId),
  );

export const recordIdSchema = z
  .string()
  .regex(/^[1-9]\d*$/)
  .transform(Number)
  .pipe(z.number().int().min(1).max(maximumDatabaseId));

export const sortOrderSchema = z
  .string()
  .regex(/^\d+$/)
  .transform(Number)
  .pipe(z.number().int().min(0).max(10000));

export const checkboxSchema = z
  .union([z.literal(""), z.literal("on")])
  .transform((value) => value === "on");

export const requiredShortTextSchema = z.string().trim().min(1).max(191);

export function optionalTextSchema(maximumLength = 191) {
  return z
    .string()
    .trim()
    .max(maximumLength)
    .transform((value) => value || null);
}

export const requiredLongTextSchema = z.string().trim().min(1).max(16000);

export function optionalHttpUrlSchema(maximumLength = 191) {
  return z
    .string()
    .trim()
    .max(maximumLength)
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
}

export const optionalEmailSchema = z
  .string()
  .trim()
  .max(191)
  .refine((value) => value === "" || z.email().safeParse(value).success)
  .transform((value) => value || null);
