"use client";

import { useState } from "react";
import { useActionState } from "react";
import { saveFaqAction } from "@/actions/faqs";
import type { AdminActionState } from "@/lib/admin-action-state";
import {
  ActionFeedback,
  AdminTextArea,
  AdminTextField,
  LanguageSelector,
  type ContentLanguage,
} from "@/components/admin/form-controls";

const initialState: AdminActionState = {};

type FaqFormData = {
  id: number;
  questionIdn: string;
  questionEn: string;
  answerIdn: string;
  answerEn: string;
  sortOrder: number;
  isPublished: boolean;
};

export function FaqForm({ faq }: { faq?: FaqFormData }) {
  const [state, formAction, isPending] = useActionState(saveFaqAction, initialState);
  const [language, setLanguage] = useState<ContentLanguage>("idn");
  const suffix = faq?.id ?? "new";

  return (
    <form action={formAction} className="space-y-4">
      <input name="id" type="hidden" value={faq?.id ?? ""} />
      <LanguageSelector value={language} onChange={setLanguage} />
      <fieldset className="space-y-4" hidden={language !== "idn"}>
        <legend className="mb-2 font-medium text-slate-800">Bahasa Indonesia</legend>
        <AdminTextField
          defaultValue={faq?.questionIdn ?? ""}
          id={`faq-question-idn-${suffix}`}
          label="Pertanyaan"
          name="questionIdn"
          required={language === "idn"}
        />
        <AdminTextArea
          defaultValue={faq?.answerIdn ?? ""}
          id={`faq-answer-idn-${suffix}`}
          label="Jawaban"
          name="answerIdn"
          required={language === "idn"}
        />
      </fieldset>
      <fieldset className="space-y-4" hidden={language !== "en"}>
        <legend className="mb-2 font-medium text-slate-800">English</legend>
        <AdminTextField
          defaultValue={faq?.questionEn ?? ""}
          id={`faq-question-en-${suffix}`}
          label="Question"
          name="questionEn"
          required={language === "en"}
        />
        <AdminTextArea
          defaultValue={faq?.answerEn ?? ""}
          id={`faq-answer-en-${suffix}`}
          label="Answer"
          name="answerEn"
          required={language === "en"}
        />
      </fieldset>
      <div className="grid gap-4 sm:grid-cols-[10rem_1fr] sm:items-end">
        <div>
          <label
            className="mb-1 block text-sm font-medium text-slate-700"
            htmlFor={`faq-sort-order-${suffix}`}
          >
            Urutan
          </label>
          <input
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900"
            defaultValue={faq?.sortOrder ?? 0}
            id={`faq-sort-order-${suffix}`}
            max={10000}
            min={0}
            name="sortOrder"
            required
            type="number"
          />
        </div>
        <label className="flex items-center gap-2 pb-2 text-sm text-slate-700">
          <input
            defaultChecked={faq?.isPublished ?? false}
            name="isPublished"
            type="checkbox"
          />
          Publikasikan FAQ
        </label>
      </div>
      <ActionFeedback state={state} />
      <button
        className="rounded-md bg-blue-800 px-4 py-2 font-medium text-white hover:bg-blue-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800 disabled:opacity-60"
        disabled={isPending}
        type="submit"
      >
        {isPending ? "Menyimpan..." : faq ? "Simpan perubahan" : "Tambah FAQ"}
      </button>
    </form>
  );
}
