"use client";

import Image from "next/image";
import Link from "next/link";
import { useActionState, useState } from "react";
import { saveArticleAction, type ArticleActionState } from "@/actions/articles";
import { ActionFeedback, AdminTextArea, AdminTextField, ImageUploadInput, LanguageSelector, type ContentLanguage } from "@/components/admin/form-controls";
import { MarkdownContent } from "@/components/markdown-content";

const initialState: ArticleActionState = {};

export type ArticleFormData = {
  id: number;
  slugIdn: string;
  slugEn: string | null;
  titleIdn: string;
  titleEn: string | null;
  excerptIdn: string;
  excerptEn: string | null;
  contentIdn: string;
  contentEn: string | null;
  coverUrl: string | null;
  isPublished: boolean;
};

export function ArticleForm({ article }: { article?: ArticleFormData }) {
  const [state, formAction, isPending] = useActionState(
    saveArticleAction,
    initialState,
  );
  const [language, setLanguage] = useState<ContentLanguage>("idn");
  const [contentIdn, setContentIdn] = useState(article?.contentIdn ?? "");
  const [contentEn, setContentEn] = useState(article?.contentEn ?? "");
  const [coverUrl, setCoverUrl] = useState(article?.coverUrl ?? "");
  const suffix = article?.id ?? "new";
  const previewContent = language === "idn" ? contentIdn : contentEn;

  return (
    <form action={formAction} className="space-y-6">
      <input name="id" type="hidden" value={article?.id ?? ""} />
      <LanguageSelector value={language} onChange={setLanguage} />

      <fieldset className="space-y-4" hidden={language !== "idn"}>
        <legend className="font-medium text-slate-800">Bahasa Indonesia</legend>
        <div className="grid gap-4 md:grid-cols-2">
          <AdminTextField
            defaultValue={article?.slugIdn ?? ""}
            id={`article-slug-idn-${suffix}`}
            label="Slug"
            name="slugIdn"
            required
          />
          <AdminTextField
            defaultValue={article?.titleIdn ?? ""}
            id={`article-title-idn-${suffix}`}
            label="Judul"
            maxLength={191}
            name="titleIdn"
            required
          />
        </div>
        <AdminTextArea
          defaultValue={article?.excerptIdn ?? ""}
          id={`article-excerpt-idn-${suffix}`}
          label="Ringkasan"
          name="excerptIdn"
          required
        />
        <label
          className="block text-sm font-medium text-slate-700"
          htmlFor={`article-content-idn-${suffix}`}
        >
          Isi dalam Markdown
          <textarea
            className="mt-1 min-h-72 w-full rounded-md border border-slate-300 px-3 py-2 font-mono text-sm text-slate-900 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/20"
            id={`article-content-idn-${suffix}`}
            maxLength={200000}
            name="contentIdn"
            onChange={(event) => setContentIdn(event.currentTarget.value)}
            required
            value={contentIdn}
          />
        </label>
      </fieldset>

      <fieldset className="space-y-4" hidden={language !== "en"}>
        <legend className="font-medium text-slate-800">
          English (opsional; tampil jika slug, judul, dan isi lengkap)
        </legend>
        <div className="grid gap-4 md:grid-cols-2">
          <AdminTextField
            defaultValue={article?.slugEn ?? ""}
            id={`article-slug-en-${suffix}`}
            label="Slug"
            name="slugEn"
          />
          <AdminTextField
            defaultValue={article?.titleEn ?? ""}
            id={`article-title-en-${suffix}`}
            label="Title"
            maxLength={191}
            name="titleEn"
          />
        </div>
        <AdminTextArea
          defaultValue={article?.excerptEn ?? ""}
          id={`article-excerpt-en-${suffix}`}
          label="Excerpt (opsional)"
          name="excerptEn"
        />
        <label
          className="block text-sm font-medium text-slate-700"
          htmlFor={`article-content-en-${suffix}`}
        >
          Content in Markdown (optional)
          <textarea
            className="mt-1 min-h-72 w-full rounded-md border border-slate-300 px-3 py-2 font-mono text-sm text-slate-900 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/20"
            id={`article-content-en-${suffix}`}
            maxLength={200000}
            name="contentEn"
            onChange={(event) => setContentEn(event.currentTarget.value)}
            value={contentEn}
          />
        </label>
      </fieldset>

      <section
        aria-label="Pratinjau Markdown"
        className="space-y-3 rounded-lg border border-slate-200 bg-white p-4"
      >
        <h2 className="font-medium text-slate-800">Pratinjau</h2>
        {previewContent.trim() ? (
          <MarkdownContent content={previewContent} />
        ) : (
          <p className="text-sm text-slate-500">Pratinjau akan muncul di sini.</p>
        )}
      </section>

      <section className="space-y-3">
        <label
          className="block text-sm font-medium text-slate-700"
          htmlFor={`article-cover-url-${suffix}`}
        >
          URL gambar sampul
          <input
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900"
            id={`article-cover-url-${suffix}`}
            name="coverUrl"
            onChange={(event) => setCoverUrl(event.currentTarget.value)}
            value={coverUrl}
          />
        </label>
        <ImageUploadInput label="Unggah gambar sampul" onUploaded={setCoverUrl} />
        {coverUrl ? (
          <div className="space-y-2">
            <Image
              alt="Pratinjau gambar sampul artikel"
              className="max-h-64 w-auto rounded-lg object-cover"
              height={512}
              src={coverUrl}
              unoptimized
              width={768}
            />
            <button
              className="text-sm font-medium text-red-700 underline"
              onClick={() => setCoverUrl("")}
              type="button"
            >
              Hapus gambar sampul
            </button>
          </div>
        ) : null}
      </section>

      <label className="flex items-center gap-2 text-sm text-slate-700">
        <input
          defaultChecked={article?.isPublished ?? false}
          name="isPublished"
          type="checkbox"
        />
        Publikasikan artikel
      </label>

      <ActionFeedback state={state} />
      <div className="flex flex-wrap items-center gap-4">
        <button
          className="rounded-md bg-blue-800 px-4 py-2 font-medium text-white hover:bg-blue-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800 disabled:opacity-60"
          disabled={isPending}
          type="submit"
        >
          {isPending
            ? "Menyimpan..."
            : article
              ? "Simpan perubahan"
              : "Tambah artikel"}
        </button>
        {state.savedArticleId && !article ? (
          <Link
            className="text-sm font-medium text-blue-800 underline"
            href={`/admin/articles/${state.savedArticleId}`}
          >
            Buka artikel
          </Link>
        ) : null}
      </div>
    </form>
  );
}
