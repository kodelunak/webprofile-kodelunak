"use client";

import { useState } from "react";
import { useActionState } from "react";
import { saveCompanyProfileAction } from "@/actions/company-profile";
import type { AdminActionState } from "@/lib/admin-action-state";
import {
  ActionFeedback,
  AdminTextField,
  LanguageSelector,
  type ContentLanguage,
} from "@/components/admin/form-controls";

const initialState: AdminActionState = {};

export type CompanyProfileFormData = {
  name: string;
  headlineIdn: string;
  headlineEn: string;
  subheadlineIdn: string;
  subheadlineEn: string;
  email: string;
  whatsapp: string;
  instagramUrl: string;
  linkedinUrl: string;
  githubUrl: string;
};

export function CompanyProfileForm({ profile }: { profile: CompanyProfileFormData }) {
  const [state, formAction, isPending] = useActionState(
    saveCompanyProfileAction,
    initialState,
  );
  const [language, setLanguage] = useState<ContentLanguage>("idn");

  return (
    <form action={formAction} className="space-y-6">
      <section className="space-y-4 rounded-lg border border-slate-200 bg-white p-5">
        <h2 className="text-lg font-semibold text-slate-900">Identitas perusahaan</h2>
        <AdminTextField
          defaultValue={profile.name}
          id="company-name"
          label="Nama perusahaan"
          name="name"
          required
        />
        <LanguageSelector value={language} onChange={setLanguage} />
        <fieldset className="space-y-4" hidden={language !== "idn"}>
          <legend className="mb-2 font-medium text-slate-800">
            Bahasa Indonesia
          </legend>
          <AdminTextField
            defaultValue={profile.headlineIdn}
            id="company-headline-idn"
            label="Headline (opsional)"
            name="headlineIdn"
          />
          <AdminTextField
            defaultValue={profile.subheadlineIdn}
            id="company-subheadline-idn"
            label="Subheadline (opsional)"
            name="subheadlineIdn"
          />
        </fieldset>
        <fieldset className="space-y-4" hidden={language !== "en"}>
          <legend className="mb-2 font-medium text-slate-800">English</legend>
          <AdminTextField
            defaultValue={profile.headlineEn}
            id="company-headline-en"
            label="Headline (optional)"
            name="headlineEn"
          />
          <AdminTextField
            defaultValue={profile.subheadlineEn}
            id="company-subheadline-en"
            label="Subheadline (optional)"
            name="subheadlineEn"
          />
        </fieldset>
      </section>

      <section className="space-y-4 rounded-lg border border-slate-200 bg-white p-5">
        <h2 className="text-lg font-semibold text-slate-900">Kontak dan media sosial</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <AdminTextField
            defaultValue={profile.email}
            id="company-email"
            label="Email (opsional)"
            name="email"
            type="email"
          />
          <AdminTextField
            defaultValue={profile.whatsapp}
            id="company-whatsapp"
            label="WhatsApp (opsional)"
            name="whatsapp"
          />
          <AdminTextField
            defaultValue={profile.instagramUrl}
            id="company-instagram"
            label="Instagram URL (opsional)"
            name="instagramUrl"
            type="url"
          />
          <AdminTextField
            defaultValue={profile.linkedinUrl}
            id="company-linkedin"
            label="LinkedIn URL (opsional)"
            name="linkedinUrl"
            type="url"
          />
          <AdminTextField
            defaultValue={profile.githubUrl}
            id="company-github"
            label="GitHub URL (opsional)"
            name="githubUrl"
            type="url"
          />
        </div>
        <p className="text-sm text-slate-600">
          Field selain nama boleh dibiarkan kosong.
        </p>
      </section>

      <ActionFeedback state={state} />
      <button
        className="rounded-md bg-blue-800 px-5 py-2.5 font-medium text-white hover:bg-blue-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800 disabled:opacity-60"
        disabled={isPending}
        type="submit"
      >
        {isPending ? "Menyimpan..." : "Simpan profil"}
      </button>
    </form>
  );
}
