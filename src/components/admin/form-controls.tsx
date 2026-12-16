"use client";

import { useState, type ChangeEvent } from "react";
import { z } from "zod";
import type { AdminActionState } from "@/lib/admin-action-state";
import { MAX_IMAGE_UPLOAD_BYTES } from "@/lib/upload-constants";

export function ActionFeedback({ state }: { state: AdminActionState }) {
  if (!state.message) {
    return null;
  }

  return (
    <p
      aria-live="polite"
      className={
        state.kind === "error" ? "text-sm text-red-700" : "text-sm text-green-700"
      }
      role={state.kind === "error" ? "alert" : "status"}
    >
      {state.message}
    </p>
  );
}

export type ContentLanguage = "idn" | "en";

export function LanguageSelector({
  value,
  onChange,
}: {
  value: ContentLanguage;
  onChange: (language: ContentLanguage) => void;
}) {
  return (
    <fieldset className="rounded-lg border border-slate-200 bg-white p-4">
      <legend className="px-1 text-sm font-medium text-slate-700">
        Bahasa konten
      </legend>
      <div className="flex flex-wrap gap-5">
        <label className="flex items-center gap-2 text-sm text-slate-700">
          <input
            checked={value === "idn"}
            name="contentLanguage"
            onChange={() => onChange("idn")}
            type="radio"
            value="idn"
          />
          Indonesia
        </label>
        <label className="flex items-center gap-2 text-sm text-slate-700">
          <input
            checked={value === "en"}
            name="contentLanguage"
            onChange={() => onChange("en")}
            type="radio"
            value="en"
          />
          English
        </label>
      </div>
    </fieldset>
  );
}

export function AdminTextField({
  id,
  label,
  name,
  defaultValue,
  required = false,
  maxLength = 191,
  type = "text",
}: {
  id: string;
  label: string;
  name: string;
  defaultValue: string;
  required?: boolean;
  maxLength?: number;
  type?: "email" | "text" | "url";
}) {
  return (
    <div>
      <label className="mb-1 block text-sm font-medium text-slate-700" htmlFor={id}>
        {label}
      </label>
      <input
        className="w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/20"
        defaultValue={defaultValue}
        id={id}
        maxLength={maxLength}
        name={name}
        required={required}
        type={type}
      />
    </div>
  );
}

export function AdminTextArea({
  id,
  label,
  name,
  defaultValue,
  required = false,
}: {
  id: string;
  label: string;
  name: string;
  defaultValue: string;
  required?: boolean;
}) {
  return (
    <div>
      <label className="mb-1 block text-sm font-medium text-slate-700" htmlFor={id}>
        {label}
      </label>
      <textarea
        className="min-h-28 w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/20"
        defaultValue={defaultValue}
        id={id}
        maxLength={16000}
        name={name}
        required={required}
      />
    </div>
  );
}

const uploadedUrlSchema = z.string().regex(/^\/api\/uploads\/[a-f0-9]{32}\.(?:jpg|png|webp)$/);
const errorResponseSchema = z.object({ error: z.string() });

export function ImageUploadInput({
  label,
  onUploaded,
}: {
  label: string;
  onUploaded: (url: string) => void;
}) {
  const [isPending, setIsPending] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];

    if (!file) {
      return;
    }

    setErrorMessage("");
    if (file.size > MAX_IMAGE_UPLOAD_BYTES) {
      setErrorMessage("Ukuran gambar maksimal 2 MB.");
      input.value = "";
      return;
    }

    setIsPending(true);
    try {
      const body = new FormData();
      body.append("file", file);

      const response = await fetch("/api/uploads", { method: "POST", body });
      const payload: unknown = await response.json();

      if (!response.ok) {
        const errorPayload = errorResponseSchema.safeParse(payload);
        setErrorMessage(
          errorPayload.success ? errorPayload.data.error : "Upload gambar gagal.",
        );
        return;
      }

      const result = z.object({ url: uploadedUrlSchema }).safeParse(payload);
      if (!result.success) {
        setErrorMessage("Server mengembalikan alamat gambar yang tidak valid.");
        return;
      }

      onUploaded(result.data.url);
    } catch (error) {
      if (error instanceof TypeError) {
        setErrorMessage("Tidak dapat menghubungi server untuk mengunggah gambar.");
      } else if (error instanceof SyntaxError) {
        setErrorMessage("Respons upload gambar tidak valid.");
      } else {
        throw error;
      }
    } finally {
      setIsPending(false);
      input.value = "";
    }
  }

  return (
    <div className="space-y-1">
      <label className="block text-sm font-medium text-slate-700">
        {label} (JPG, PNG, WebP; maks. 2 MB)
        <input
          accept="image/jpeg,image/png,image/webp"
          className="mt-1 block w-full text-sm text-slate-700 file:mr-3 file:rounded-md file:border-0 file:bg-slate-100 file:px-3 file:py-2 file:font-medium"
          disabled={isPending}
          onChange={handleChange}
          type="file"
        />
      </label>
      {isPending ? (
        <p aria-live="polite" className="text-sm text-slate-600" role="status">
          Mengunggah gambar...
        </p>
      ) : null}
      {errorMessage ? (
        <p aria-live="polite" className="text-sm text-red-700" role="alert">
          {errorMessage}
        </p>
      ) : null}
    </div>
  );
}
