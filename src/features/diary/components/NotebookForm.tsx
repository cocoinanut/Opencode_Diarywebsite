"use client";

import { useI18n } from "@/components/LocaleProvider";
import { useActionState } from "react";
import {
  createNotebookAction,
  updateNotebookAction,
  type DiaryFormState,
} from "@/features/diary/actions";
import { Save } from "lucide-react";

const INITIAL_STATE: DiaryFormState = { error: "" };

interface NotebookFormProps {
  mode?: "create" | "edit";
  notebook?: {
    slug: string;
    name: string;
    description: string;
    color: string;
  };
}

export default function NotebookForm({
  mode = "create",
  notebook,
}: NotebookFormProps) {
  const { t } = useI18n();
  const action =
    mode === "create" ? createNotebookAction : updateNotebookAction;
  const [state, formAction, isPending] = useActionState(
    action,
    INITIAL_STATE
  );

  return (
    <form action={formAction} className="space-y-5">
      {notebook && (
        <input type="hidden" name="originalSlug" value={notebook.slug} />
      )}

      <div className="grid gap-5 md:grid-cols-2">
        <label className="space-y-2">
          <span className="text-sm font-medium text-stone-600">{t("名称")}</span>
          <input
            name="name"
            defaultValue={notebook?.name}
            maxLength={32}
            className="w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-stone-900 outline-none transition focus:border-rose-300 focus:ring-4 focus:ring-rose-100"
          />
        </label>
        <label className="space-y-2">
          <span className="text-sm font-medium text-stone-600">{t("路径名")}</span>
          <input
            name="slug"
            defaultValue={notebook?.slug}
            maxLength={48}
            placeholder="travel-plan"
            className="w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-stone-900 outline-none transition focus:border-rose-300 focus:ring-4 focus:ring-rose-100"
          />
        </label>
      </div>

      <label className="space-y-2">
        <span className="text-sm font-medium text-stone-600">{t("描述")}</span>
        <textarea
          name="description"
          rows={4}
          defaultValue={notebook?.description}
          maxLength={180}
          className="w-full resize-y rounded-xl border border-stone-200 bg-white px-4 py-3 text-stone-900 outline-none transition focus:border-rose-300 focus:ring-4 focus:ring-rose-100"
        />
      </label>

      <label className="flex items-center gap-3">
        <span className="text-sm font-medium text-stone-600">{t("颜色")}</span>
        <input
          name="color"
          type="color"
          defaultValue={notebook?.color ?? "#64748b"}
          className="h-11 w-16 rounded-lg border border-stone-200 bg-white p-1"
        />
      </label>

      {state.error && (
        <p className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {t(state.error)}
        </p>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="inline-flex items-center gap-2 rounded-lg bg-stone-900 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-stone-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <Save className="h-4 w-4" aria-hidden="true" />
        {isPending
          ? t("正在保存...")
          : mode === "create"
          ? t("保存日记本")
          : t("保存修改")}
      </button>
    </form>
  );
}
