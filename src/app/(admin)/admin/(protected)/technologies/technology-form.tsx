"use client";

import { useActionState } from "react";
import {
  saveTechnologyAction,
  type TechnologyActionState,
} from "@/actions/technologies";

const initialState: TechnologyActionState = {};

type TechnologyFormProps = {
  id?: number;
  name?: string;
  sortOrder?: number;
};

export function TechnologyForm({
  id,
  name = "",
  sortOrder = 0,
}: TechnologyFormProps) {
  const [state, formAction, isPending] = useActionState(
    saveTechnologyAction,
    initialState,
  );
  const nameInputId = `technology-name-${id ?? "new"}`;
  const sortOrderInputId = `technology-sort-order-${id ?? "new"}`;

  return (
    <form action={formAction} className="grid gap-3 sm:grid-cols-[1fr_8rem_auto]">
      <input name="id" type="hidden" value={id ?? ""} />
      <div>
        <label
          className="mb-1 block text-sm font-medium text-slate-700"
          htmlFor={nameInputId}
        >
          Nama teknologi
        </label>
        <input
          className="w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/20"
          defaultValue={name}
          id={nameInputId}
          maxLength={191}
          name="name"
          required
        />
      </div>
      <div>
        <label
          className="mb-1 block text-sm font-medium text-slate-700"
          htmlFor={sortOrderInputId}
        >
          Urutan
        </label>
        <input
          className="w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/20"
          defaultValue={sortOrder}
          id={sortOrderInputId}
          max={10000}
          min={0}
          name="sortOrder"
          required
          type="number"
        />
      </div>
      <div className="flex items-end">
        <button
          className="w-full rounded-md bg-blue-800 px-4 py-2 font-medium text-white hover:bg-blue-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800 disabled:opacity-60"
          disabled={isPending}
          type="submit"
        >
          {isPending ? "Menyimpan..." : id ? "Simpan" : "Tambah"}
        </button>
      </div>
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
    </form>
  );
}
