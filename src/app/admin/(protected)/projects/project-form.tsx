"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type ChangeEvent } from "react";
import { useActionState } from "react";
import { z } from "zod";
import {
  saveProjectAction,
  type ProjectActionState,
} from "@/actions/projects";
import { MAX_IMAGE_UPLOAD_BYTES } from "@/lib/upload-constants";

type GalleryImage = {
  imageUrl: string;
  captionIdn: string;
  captionEn: string;
};

export type ProjectFormData = {
  id?: number;
  slug: string;
  titleIdn: string;
  titleEn: string;
  summaryIdn: string;
  summaryEn: string;
  clientName: string;
  problemIdn: string;
  problemEn: string;
  solutionIdn: string;
  solutionEn: string;
  resultIdn: string;
  resultEn: string;
  thumbnailUrl: string;
  demoUrl: string;
  isFeatured: boolean;
  isPublished: boolean;
  sortOrder: number;
  technologyIds: number[];
  images: GalleryImage[];
};

type TechnologyOption = {
  id: number;
  name: string;
};

type ProjectFormProps = {
  project?: ProjectFormData;
  technologies: TechnologyOption[];
};

const initialState: ProjectActionState = {};
const uploadedUrlSchema = z.string().regex(/^\/api\/uploads\/[a-f0-9]{32}\.(?:jpg|png|webp)$/);
const errorResponseSchema = z.object({ error: z.string() });

function ImageUploadInput({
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

function TextField({
  id,
  label,
  name,
  defaultValue,
  required = false,
  maxLength,
  type = "text",
}: {
  id: string;
  label: string;
  name: string;
  defaultValue: string;
  required?: boolean;
  maxLength?: number;
  type?: "text" | "url";
}) {
  return (
    <div>
      <label
        className="mb-1 block text-sm font-medium text-slate-700"
        htmlFor={id}
      >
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

function TextAreaField({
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
      <label
        className="mb-1 block text-sm font-medium text-slate-700"
        htmlFor={id}
      >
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

export function ProjectForm({ project, technologies }: ProjectFormProps) {
  const [state, formAction, isPending] = useActionState(saveProjectAction, initialState);
  const [thumbnailUrl, setThumbnailUrl] = useState(project?.thumbnailUrl ?? "");
  const [images, setImages] = useState(project?.images ?? []);
  const [contentLanguage, setContentLanguage] = useState<"idn" | "en">("idn");

  function updateImage(
    index: number,
    field: "captionIdn" | "captionEn",
    value: string,
  ) {
    setImages((currentImages) =>
      currentImages.map((image, imageIndex) =>
        imageIndex === index ? { ...image, [field]: value } : image,
      ),
    );
  }

  return (
    <form action={formAction} className="space-y-8">
      <input name="id" type="hidden" value={project?.id ?? ""} />
      <fieldset className="rounded-lg border border-slate-200 bg-white p-5">
        <legend className="px-1 text-sm font-medium text-slate-700">
          Bahasa konten
        </legend>
        <div className="flex flex-wrap gap-5">
          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input
              checked={contentLanguage === "idn"}
              name="contentLanguage"
              onChange={() => setContentLanguage("idn")}
              type="radio"
              value="idn"
            />
            Indonesia
          </label>
          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input
              checked={contentLanguage === "en"}
              name="contentLanguage"
              onChange={() => setContentLanguage("en")}
              type="radio"
              value="en"
            />
            English
          </label>
        </div>
      </fieldset>

      <section className="space-y-4 rounded-lg border border-slate-200 bg-white p-5">
        <h2 className="text-lg font-semibold text-slate-900">Informasi proyek</h2>
        <TextField
          defaultValue={project?.slug ?? ""}
          id="project-slug"
          label="Slug (huruf kecil dan tanda hubung)"
          maxLength={191}
          name="slug"
          required
        />
        <div className="grid gap-4 md:grid-cols-2">
          <TextField
            defaultValue={project?.clientName ?? ""}
            id="project-client-name"
            label="Nama klien (opsional)"
            maxLength={191}
            name="clientName"
          />
          <TextField
            defaultValue={project?.demoUrl ?? ""}
            id="project-demo-url"
            label="URL demo (opsional)"
            maxLength={2048}
            name="demoUrl"
            type="url"
          />
        </div>
        <fieldset className="space-y-4" hidden={contentLanguage !== "idn"}>
          <legend className="mb-2 font-medium text-slate-800">
            Bahasa Indonesia
          </legend>
          <div className="grid gap-4 md:grid-cols-2">
            <TextField
              defaultValue={project?.titleIdn ?? ""}
              id="project-title-idn"
              label="Judul (Indonesia)"
              maxLength={191}
              name="titleIdn"
              required={contentLanguage === "idn"}
            />
            <TextAreaField
              defaultValue={project?.summaryIdn ?? ""}
              id="project-summary-idn"
              label="Ringkasan (Indonesia)"
              name="summaryIdn"
              required={contentLanguage === "idn"}
            />
          </div>
        </fieldset>
        <fieldset className="space-y-4" hidden={contentLanguage !== "en"}>
          <legend className="mb-2 font-medium text-slate-800">English</legend>
          <div className="grid gap-4 md:grid-cols-2">
            <TextField
              defaultValue={project?.titleEn ?? ""}
              id="project-title-en"
              label="Title"
              maxLength={191}
              name="titleEn"
              required={contentLanguage === "en"}
            />
            <TextAreaField
              defaultValue={project?.summaryEn ?? ""}
              id="project-summary-en"
              label="Summary"
              name="summaryEn"
              required={contentLanguage === "en"}
            />
          </div>
        </fieldset>
      </section>

      <section className="space-y-4 rounded-lg border border-slate-200 bg-white p-5">
        <h2 className="text-lg font-semibold text-slate-900">Studi kasus</h2>
        <fieldset className="space-y-4" hidden={contentLanguage !== "idn"}>
          <legend className="mb-2 font-medium text-slate-800">
            Bahasa Indonesia
          </legend>
          <div className="grid gap-4 md:grid-cols-2">
            <TextAreaField
              defaultValue={project?.problemIdn ?? ""}
              id="project-problem-idn"
              label="Masalah (Indonesia)"
              name="problemIdn"
              required={contentLanguage === "idn"}
            />
            <TextAreaField
              defaultValue={project?.solutionIdn ?? ""}
              id="project-solution-idn"
              label="Solusi (Indonesia)"
              name="solutionIdn"
              required={contentLanguage === "idn"}
            />
            <TextAreaField
              defaultValue={project?.resultIdn ?? ""}
              id="project-result-idn"
              label="Hasil (opsional)"
              name="resultIdn"
            />
          </div>
        </fieldset>
        <fieldset className="space-y-4" hidden={contentLanguage !== "en"}>
          <legend className="mb-2 font-medium text-slate-800">English</legend>
          <div className="grid gap-4 md:grid-cols-2">
            <TextAreaField
              defaultValue={project?.problemEn ?? ""}
              id="project-problem-en"
              label="Problem"
              name="problemEn"
              required={contentLanguage === "en"}
            />
            <TextAreaField
              defaultValue={project?.solutionEn ?? ""}
              id="project-solution-en"
              label="Solution"
              name="solutionEn"
              required={contentLanguage === "en"}
            />
            <TextAreaField
              defaultValue={project?.resultEn ?? ""}
              id="project-result-en"
              label="Result (optional)"
              name="resultEn"
            />
          </div>
        </fieldset>
      </section>

      <section className="space-y-4 rounded-lg border border-slate-200 bg-white p-5">
        <h2 className="text-lg font-semibold text-slate-900">Teknologi</h2>
        {technologies.length === 0 ? (
          <p className="text-sm text-slate-600">
            Belum ada teknologi. Tambahkan teknologi sebelum menautkannya ke proyek.
          </p>
        ) : (
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {technologies.map((technology) => (
              <label className="flex items-center gap-2 text-sm text-slate-700" key={technology.id}>
                <input
                  defaultChecked={project?.technologyIds.includes(technology.id) ?? false}
                  name="technologyIds"
                  type="checkbox"
                  value={technology.id}
                />
                {technology.name}
              </label>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-4 rounded-lg border border-slate-200 bg-white p-5">
        <h2 className="text-lg font-semibold text-slate-900">Gambar</h2>
        <div className="space-y-3">
          {thumbnailUrl ? (
            <div className="flex items-center gap-4">
              <Image
                alt="Thumbnail proyek"
                className="h-24 w-40 rounded object-cover"
                height={96}
                src={thumbnailUrl}
                unoptimized
                width={160}
              />
              <button
                className="rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
                onClick={() => setThumbnailUrl("")}
                type="button"
              >
                Hapus thumbnail
              </button>
            </div>
          ) : null}
          <input name="thumbnailUrl" type="hidden" value={thumbnailUrl} />
          <ImageUploadInput
            label="Thumbnail"
            onUploaded={(url) => setThumbnailUrl(url)}
          />
        </div>
        <div className="space-y-4 border-t border-slate-200 pt-4">
          <ImageUploadInput
            label="Tambah gambar galeri"
            onUploaded={(imageUrl) =>
              setImages((currentImages) => [
                ...currentImages,
                { imageUrl, captionIdn: "", captionEn: "" },
              ])
            }
          />
          {images.length === 0 ? (
            <p className="text-sm text-slate-600">Belum ada gambar galeri.</p>
          ) : (
            <ol className="space-y-4">
              {images.map((image, index) => (
                <li
                  className="grid gap-3 rounded-md border border-slate-200 p-3 md:grid-cols-[10rem_1fr_auto]"
                  key={`${image.imageUrl}-${index}`}
                >
                  <Image
                    alt={`Gambar galeri ${index + 1}`}
                    className="h-24 w-40 rounded object-cover"
                    height={96}
                    src={image.imageUrl}
                    unoptimized
                    width={160}
                  />
                  <div className="grid gap-3">
                    <fieldset hidden={contentLanguage !== "idn"}>
                      <legend className="sr-only">
                        Caption Indonesia gambar {index + 1}
                      </legend>
                      <input
                        aria-label={`Caption Indonesia gambar ${index + 1}`}
                        className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                        maxLength={16000}
                        name="galleryCaptionsIdn"
                        onChange={(event) =>
                          updateImage(index, "captionIdn", event.target.value)
                        }
                        placeholder="Caption (Indonesia, opsional)"
                        value={image.captionIdn}
                      />
                    </fieldset>
                    <fieldset hidden={contentLanguage !== "en"}>
                      <legend className="sr-only">
                        Caption English gambar {index + 1}
                      </legend>
                      <input
                        aria-label={`Caption English gambar ${index + 1}`}
                        className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                        maxLength={16000}
                        name="galleryCaptionsEn"
                        onChange={(event) =>
                          updateImage(index, "captionEn", event.target.value)
                        }
                        placeholder="Caption (English, opsional)"
                        value={image.captionEn}
                      />
                    </fieldset>
                    <input
                      name="galleryImageUrls"
                      type="hidden"
                      value={image.imageUrl}
                    />
                  </div>
                  <button
                    className="self-start rounded-md border border-red-300 px-3 py-2 text-sm text-red-700 hover:bg-red-50"
                    onClick={() =>
                      setImages((currentImages) =>
                        currentImages.filter((_, imageIndex) => imageIndex !== index),
                      )
                    }
                    type="button"
                  >
                    Hapus
                  </button>
                </li>
              ))}
            </ol>
          )}
        </div>
      </section>

      <section className="space-y-4 rounded-lg border border-slate-200 bg-white p-5">
        <h2 className="text-lg font-semibold text-slate-900">Publikasi</h2>
        <div>
          <label
            className="mb-1 block text-sm font-medium text-slate-700"
            htmlFor="project-sort-order"
          >
            Urutan
          </label>
          <input
            className="w-40 rounded-md border border-slate-300 px-3 py-2 text-slate-900"
            defaultValue={project?.sortOrder ?? 0}
            id="project-sort-order"
            max={10000}
            min={0}
            name="sortOrder"
            required
            type="number"
          />
        </div>
        <label className="flex items-center gap-2 text-sm text-slate-700">
          <input
            defaultChecked={project?.isFeatured ?? false}
            name="isFeatured"
            type="checkbox"
          />
          Tampilkan sebagai proyek unggulan
        </label>
        <label className="flex items-center gap-2 text-sm text-slate-700">
          <input
            defaultChecked={project?.isPublished ?? false}
            name="isPublished"
            type="checkbox"
          />
          Publikasikan proyek
        </label>
      </section>

      {state.message ? (
        <p
          aria-live="polite"
          className={
            state.kind === "error" ? "text-sm text-red-700" : "text-sm text-green-700"
          }
          role={state.kind === "error" ? "alert" : "status"}
        >
          {state.message}
        </p>
      ) : null}
      {state.savedProjectId ? (
        <Link
          className="inline-block text-sm font-medium text-blue-800 hover:underline"
          href={`/admin/projects/${state.savedProjectId}`}
        >
          Buka proyek yang disimpan
        </Link>
      ) : null}
      <div className="flex gap-3">
        <button
          className="rounded-md bg-blue-800 px-5 py-2.5 font-medium text-white hover:bg-blue-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800 disabled:opacity-60"
          disabled={isPending}
          type="submit"
        >
          {isPending ? "Menyimpan..." : "Simpan proyek"}
        </button>
        <Link
          className="rounded-md border border-slate-300 px-5 py-2.5 font-medium text-slate-700 hover:bg-slate-50"
          href="/admin/projects"
        >
          Batal
        </Link>
      </div>
    </form>
  );
}
