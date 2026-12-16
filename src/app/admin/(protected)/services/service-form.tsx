"use client";

import { useState } from "react";
import { useActionState } from "react";
import { saveServiceAction } from "@/actions/services";
import type { AdminActionState } from "@/lib/admin-action-state";
import {
  ActionFeedback,
  AdminTextArea,
  AdminTextField,
  LanguageSelector,
  type ContentLanguage,
} from "@/components/admin/form-controls";

const initialState: AdminActionState = {};

type ServiceFormData = {
  id: number;
  titleIdn: string;
  titleEn: string;
  descriptionIdn: string;
  descriptionEn: string;
  sortOrder: number;
  isPublished: boolean;
};

export function ServiceForm({ service }: { service?: ServiceFormData }) {
  const [state, formAction, isPending] = useActionState(
    saveServiceAction,
    initialState,
  );
  const [language, setLanguage] = useState<ContentLanguage>("idn");
  const suffix = service?.id ?? "new";

  return (
    <form action={formAction} className="space-y-4">
      <input name="id" type="hidden" value={service?.id ?? ""} />
      <LanguageSelector value={language} onChange={setLanguage} />
      <fieldset className="space-y-4" hidden={language !== "idn"}>
        <legend className="mb-2 font-medium text-slate-800">Bahasa Indonesia</legend>
        <AdminTextField
          defaultValue={service?.titleIdn ?? ""}
          id={`service-title-idn-${suffix}`}
          label="Judul layanan"
          name="titleIdn"
          required={language === "idn"}
        />
        <AdminTextArea
          defaultValue={service?.descriptionIdn ?? ""}
          id={`service-description-idn-${suffix}`}
          label="Deskripsi layanan"
          name="descriptionIdn"
          required={language === "idn"}
        />
      </fieldset>
      <fieldset className="space-y-4" hidden={language !== "en"}>
        <legend className="mb-2 font-medium text-slate-800">English</legend>
        <AdminTextField
          defaultValue={service?.titleEn ?? ""}
          id={`service-title-en-${suffix}`}
          label="Service title"
          name="titleEn"
          required={language === "en"}
        />
        <AdminTextArea
          defaultValue={service?.descriptionEn ?? ""}
          id={`service-description-en-${suffix}`}
          label="Service description"
          name="descriptionEn"
          required={language === "en"}
        />
      </fieldset>
      <div className="grid gap-4 sm:grid-cols-[10rem_1fr] sm:items-end">
        <div>
          <label
            className="mb-1 block text-sm font-medium text-slate-700"
            htmlFor={`service-sort-order-${suffix}`}
          >
            Urutan
          </label>
          <input
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900"
            defaultValue={service?.sortOrder ?? 0}
            id={`service-sort-order-${suffix}`}
            max={10000}
            min={0}
            name="sortOrder"
            required
            type="number"
          />
        </div>
        <label className="flex items-center gap-2 pb-2 text-sm text-slate-700">
          <input
            defaultChecked={service?.isPublished ?? false}
            name="isPublished"
            type="checkbox"
          />
          Publikasikan layanan
        </label>
      </div>
      <ActionFeedback state={state} />
      <button
        className="rounded-md bg-blue-800 px-4 py-2 font-medium text-white hover:bg-blue-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800 disabled:opacity-60"
        disabled={isPending}
        type="submit"
      >
        {isPending ? "Menyimpan..." : service ? "Simpan perubahan" : "Tambah layanan"}
      </button>
    </form>
  );
}
