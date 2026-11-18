import { MessageSquare } from "lucide-react";
import { getDiaryIdentitySlug } from "@/lib/diary-auth";
import { translator, type Locale } from "@/lib/i18n";
import { listEntryComments } from "../comments";
import { getDiaryUserBySlug, type DiaryEntry } from "../repository";
import { DeleteEntryCommentButton, EntryCommentForm } from "./EntryCommentForms";

export default async function EntryComments({ entry, locale }: { entry: DiaryEntry; locale: Locale }) {
  const t = translator(locale);
  const currentUser = getDiaryUserBySlug(await getDiaryIdentitySlug());
  const comments = listEntryComments(entry.id);
  const target = { notebookSlug: entry.notebook.slug, entryId: entry.id };
  const timestamp = new Intl.DateTimeFormat(locale, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "UTC",
    timeZoneName: "short",
  });

  return (
    <section id="comments" aria-labelledby="comments-title" className="border-t border-stone-200 pt-6">
      <h2 id="comments-title" className="flex items-center gap-2 text-xl font-bold">
        <MessageSquare size={20} aria-hidden="true" />
        {t("评论")} <span className="text-sm font-medium text-stone-500">({comments.length})</span>
      </h2>
      {comments.length === 0 ? (
        <p className="mt-4 text-sm text-stone-500">{t("还没有评论。")}</p>
      ) : (
        <ol className="mt-3 divide-y divide-stone-200">
          {comments.map((comment) => (
            <li key={comment.id} className="py-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <span className="text-sm font-semibold text-stone-800">{comment.authorName}</span>
                  <time dateTime={comment.createdAt} className="text-xs text-stone-500">
                    {timestamp.format(new Date(comment.createdAt))}
                  </time>
                </div>
                {comment.authorUserId === currentUser?.id && (
                  <DeleteEntryCommentButton {...target} commentId={comment.id} />
                )}
              </div>
              <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-stone-700">
                {comment.body}
              </p>
            </li>
          ))}
        </ol>
      )}
      {entry.status !== "published" ? (
        <p className="mt-5 text-sm text-stone-500">{t("只有已发布的日记可以评论。")}</p>
      ) : currentUser ? (
        <EntryCommentForm {...target} />
      ) : (
        <p className="mt-5 text-sm text-stone-500">{t("无法识别当前身份，请重新登录。")}</p>
      )}
    </section>
  );
}
