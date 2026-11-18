"use client";

import { useActionState, useState } from "react";
import { Send, Trash2 } from "lucide-react";
import { useI18n } from "@/components/LocaleProvider";
import { addEntryCommentAction, deleteEntryCommentAction } from "../comment-actions";
import { MAX_COMMENT_LENGTH, type CommentFormState } from "../comment-validation";

interface CommentTarget {
  notebookSlug: string;
  entryId: string;
}

const INITIAL_STATE = { error: "" };

export function EntryCommentForm({ notebookSlug, entryId }: CommentTarget) {
  const { t } = useI18n();
  const [body, setBody] = useState("");
  const [state, submit, pending] = useActionState(async (_previous: CommentFormState, formData: FormData) => {
    const result = await addEntryCommentAction(notebookSlug, entryId, formData);
    if (!result.error) setBody("");
    return result;
  }, INITIAL_STATE);

  return (
    <form action={submit} className="mt-6 space-y-3">
      <label htmlFor="comment-body" className="block text-sm font-semibold text-stone-700">
        {t("写评论")}
      </label>
      <textarea
        id="comment-body"
        name="body"
        rows={3}
        value={body}
        onChange={(event) => setBody(event.target.value)}
        maxLength={MAX_COMMENT_LENGTH}
        readOnly={pending}
        required
        className="block w-full resize-y rounded-lg border border-stone-200 bg-white px-3 py-2 text-base text-stone-900 focus-visible:outline-rose-600"
      />
      {state.error && <p role="alert" className="text-sm text-rose-700">{t(state.error)}</p>}
      <button
        type="submit"
        disabled={pending || !body.trim()}
        className="inline-flex items-center gap-2 rounded-lg bg-stone-900 px-4 py-2 text-sm font-semibold text-white hover:bg-stone-700 disabled:opacity-50"
      >
        <Send size={16} aria-hidden="true" />
        {pending ? t("正在发布...") : t("发表评论")}
      </button>
    </form>
  );
}

export function DeleteEntryCommentButton({ notebookSlug, entryId, commentId }: CommentTarget & { commentId: string }) {
  const { t } = useI18n();
  const [state, submit, pending] = useActionState(
    () => deleteEntryCommentAction(notebookSlug, entryId, commentId),
    INITIAL_STATE
  );
  const label = t("删除评论");

  return (
    <form
      action={submit}
      onSubmit={(event) => {
        if (!window.confirm(t("确定删除这条评论吗？"))) event.preventDefault();
      }}
      className="shrink-0"
    >
      <button
        type="submit"
        aria-label={label}
        title={label}
        disabled={pending}
        className="grid h-9 w-9 place-items-center rounded-lg text-stone-500 hover:bg-rose-50 hover:text-rose-800 disabled:opacity-50"
      >
        <Trash2 size={16} aria-hidden="true" />
      </button>
      {state.error && <p role="alert" className="mt-1 max-w-40 text-sm text-rose-700">{t(state.error)}</p>}
    </form>
  );
}
