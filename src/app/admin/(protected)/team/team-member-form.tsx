"use client";

import Image from "next/image";
import { useState } from "react";
import { useActionState } from "react";
import { saveTeamMemberAction } from "@/actions/team-members";
import { ImageUploadInput } from "@/components/admin/form-controls";
import {
  ActionFeedback,
  AdminTextArea,
  AdminTextField,
  LanguageSelector,
  type ContentLanguage,
} from "@/components/admin/form-controls";
import type { AdminActionState } from "@/lib/admin-action-state";

const initialState: AdminActionState = {};

type TeamMemberFormData = {
  id: number;
  name: string;
  roleIdn: string;
  roleEn: string;
  bioIdn: string;
  bioEn: string;
  photoUrl: string;
  linkedinUrl: string;
  githubUrl: string;
  sortOrder: number;
};

export function TeamMemberForm({ member }: { member?: TeamMemberFormData }) {
  const [state, formAction, isPending] = useActionState(
    saveTeamMemberAction,
    initialState,
  );
  const [language, setLanguage] = useState<ContentLanguage>("idn");
  const [photoUrl, setPhotoUrl] = useState(member?.photoUrl ?? "");
  const suffix = member?.id ?? "new";

  return (
    <form action={formAction} className="space-y-4">
      <input name="id" type="hidden" value={member?.id ?? ""} />
      <AdminTextField
        defaultValue={member?.name ?? ""}
        id={`team-name-${suffix}`}
        label="Nama"
        name="name"
        required
      />
      <LanguageSelector value={language} onChange={setLanguage} />
      <fieldset className="space-y-4" hidden={language !== "idn"}>
        <legend className="mb-2 font-medium text-slate-800">Bahasa Indonesia</legend>
        <AdminTextField
          defaultValue={member?.roleIdn ?? ""}
          id={`team-role-idn-${suffix}`}
          label="Peran"
          name="roleIdn"
          required={language === "idn"}
        />
        <AdminTextArea
          defaultValue={member?.bioIdn ?? ""}
          id={`team-bio-idn-${suffix}`}
          label="Bio"
          name="bioIdn"
          required={language === "idn"}
        />
      </fieldset>
      <fieldset className="space-y-4" hidden={language !== "en"}>
        <legend className="mb-2 font-medium text-slate-800">English</legend>
        <AdminTextField
          defaultValue={member?.roleEn ?? ""}
          id={`team-role-en-${suffix}`}
          label="Role"
          name="roleEn"
          required={language === "en"}
        />
        <AdminTextArea
          defaultValue={member?.bioEn ?? ""}
          id={`team-bio-en-${suffix}`}
          label="Bio"
          name="bioEn"
          required={language === "en"}
        />
      </fieldset>
      <div className="space-y-3">
        {photoUrl ? (
          <div className="flex items-center gap-4">
            <Image
              alt={`Foto ${member?.name ?? "anggota tim"}`}
              className="h-24 w-24 rounded-full object-cover"
              height={96}
              src={photoUrl}
              unoptimized
              width={96}
            />
            <button
              className="rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
              onClick={() => setPhotoUrl("")}
              type="button"
            >
              Hapus foto
            </button>
          </div>
        ) : null}
        <input name="photoUrl" type="hidden" value={photoUrl} />
        <ImageUploadInput
          label="Foto anggota tim (opsional)"
          onUploaded={setPhotoUrl}
        />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <AdminTextField
          defaultValue={member?.linkedinUrl ?? ""}
          id={`team-linkedin-${suffix}`}
          label="LinkedIn URL (opsional)"
          name="linkedinUrl"
          type="url"
        />
        <AdminTextField
          defaultValue={member?.githubUrl ?? ""}
          id={`team-github-${suffix}`}
          label="GitHub URL (opsional)"
          name="githubUrl"
          type="url"
        />
      </div>
      <div>
        <label
          className="mb-1 block text-sm font-medium text-slate-700"
          htmlFor={`team-sort-order-${suffix}`}
        >
          Urutan
        </label>
        <input
          className="w-40 rounded-md border border-slate-300 px-3 py-2 text-slate-900"
          defaultValue={member?.sortOrder ?? 0}
          id={`team-sort-order-${suffix}`}
          max={10000}
          min={0}
          name="sortOrder"
          required
          type="number"
        />
      </div>
      <ActionFeedback state={state} />
      <button
        className="rounded-md bg-blue-800 px-4 py-2 font-medium text-white hover:bg-blue-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800 disabled:opacity-60"
        disabled={isPending}
        type="submit"
      >
        {isPending ? "Menyimpan..." : member ? "Simpan perubahan" : "Tambah anggota"}
      </button>
    </form>
  );
}
