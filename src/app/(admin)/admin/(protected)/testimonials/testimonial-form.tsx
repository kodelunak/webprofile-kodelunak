"use client";

import { useState } from "react";
import { useActionState } from "react";
import { saveTestimonialAction } from "@/actions/testimonials";
import type { AdminActionState } from "@/lib/admin-action-state";
import {
  ActionFeedback,
  AdminTextArea,
  AdminTextField,
  LanguageSelector,
  type ContentLanguage,
} from "@/components/admin/form-controls";

const initialState: AdminActionState = {};

type TestimonialFormData = {
  id: number;
  clientName: string;
  clientRole: string;
  quoteIdn: string;
  quoteEn: string;
  isPublished: boolean;
  sortOrder: number;
};

export function TestimonialForm({
  testimonial,
}: {
  testimonial?: TestimonialFormData;
}) {
  const [state, formAction, isPending] = useActionState(
    saveTestimonialAction,
    initialState,
  );
  const [language, setLanguage] = useState<ContentLanguage>("idn");
  const suffix = testimonial?.id ?? "new";

  return (
    <form action={formAction} className="space-y-4">
      <input name="id" type="hidden" value={testimonial?.id ?? ""} />
      <div className="grid gap-4 md:grid-cols-2">
        <AdminTextField
          defaultValue={testimonial?.clientName ?? ""}
          id={`testimonial-client-name-${suffix}`}
          label="Nama klien"
          name="clientName"
          required
        />
        <AdminTextField
          defaultValue={testimonial?.clientRole ?? ""}
          id={`testimonial-client-role-${suffix}`}
          label="Peran klien (opsional)"
          name="clientRole"
        />
      </div>
      <LanguageSelector value={language} onChange={setLanguage} />
      <fieldset className="space-y-4" hidden={language !== "idn"}>
        <legend className="mb-2 font-medium text-slate-800">Bahasa Indonesia</legend>
        <AdminTextArea
          defaultValue={testimonial?.quoteIdn ?? ""}
          id={`testimonial-quote-idn-${suffix}`}
          label="Kutipan"
          name="quoteIdn"
          required={language === "idn"}
        />
      </fieldset>
      <fieldset className="space-y-4" hidden={language !== "en"}>
        <legend className="mb-2 font-medium text-slate-800">English (opsional)</legend>
        <AdminTextArea
          defaultValue={testimonial?.quoteEn ?? ""}
          id={`testimonial-quote-en-${suffix}`}
          label="Quote"
          name="quoteEn"
        />
      </fieldset>
      <div className="grid gap-4 sm:grid-cols-[10rem_1fr] sm:items-end">
        <div>
          <label
            className="mb-1 block text-sm font-medium text-slate-700"
            htmlFor={`testimonial-sort-order-${suffix}`}
          >
            Urutan
          </label>
          <input
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900"
            defaultValue={testimonial?.sortOrder ?? 0}
            id={`testimonial-sort-order-${suffix}`}
            max={10000}
            min={0}
            name="sortOrder"
            required
            type="number"
          />
        </div>
        <label className="flex items-center gap-2 pb-2 text-sm text-slate-700">
          <input
            defaultChecked={testimonial?.isPublished ?? false}
            name="isPublished"
            type="checkbox"
          />
          Publikasikan testimoni
        </label>
      </div>
      <ActionFeedback state={state} />
      <button
        className="rounded-md bg-blue-800 px-4 py-2 font-medium text-white hover:bg-blue-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800 disabled:opacity-60"
        disabled={isPending}
        type="submit"
      >
        {isPending
          ? "Menyimpan..."
          : testimonial
            ? "Simpan perubahan"
            : "Tambah testimoni"}
      </button>
    </form>
  );
}
