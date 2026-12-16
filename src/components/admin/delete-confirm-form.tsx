"use client";

import { useActionState } from "react";

export type DeleteActionState = {
  message?: string;
  kind?: "error" | "success";
};

type DeleteAction = (
  previousState: DeleteActionState,
  formData: FormData,
) => Promise<DeleteActionState>;

type DeleteConfirmFormProps = {
  action: DeleteAction;
  id: number;
  prompt: string;
  submitLabel?: string;
};

export function DeleteConfirmForm({
  action,
  id,
  prompt,
  submitLabel = "Hapus",
}: DeleteConfirmFormProps) {
  const [state, formAction, isPending] = useActionState(action, {});

  return (
    <form
      action={formAction}
      className="space-y-2"
      onSubmit={(event) => {
        if (!window.confirm(prompt)) {
          event.preventDefault();
        }
      }}
    >
      <input name="id" type="hidden" value={id} />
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
      <button
        className="rounded-md border border-red-300 px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700 disabled:opacity-60"
        disabled={isPending}
        type="submit"
      >
        {isPending ? "Menghapus..." : submitLabel}
      </button>
    </form>
  );
}
