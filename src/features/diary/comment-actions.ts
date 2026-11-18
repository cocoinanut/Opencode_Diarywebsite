"use server";

import { revalidatePath } from "next/cache";
import { getDiaryIdentitySlug, requireDiaryAuth } from "@/lib/diary-auth";
import { MAX_COMMENT_LENGTH, type CommentFormState } from "./comment-validation";
import { deleteOwnEntryComment, insertEntryComment } from "./comments";
import { getDiaryUserBySlug } from "./repository";

async function getCommentActor() {
  await requireDiaryAuth();
  return getDiaryUserBySlug(await getDiaryIdentitySlug());
}

export async function addEntryCommentAction(
  notebookSlug: string,
  entryId: string,
  formData: FormData
): Promise<CommentFormState> {
  const user = await getCommentActor();
  if (!user) return { error: "无法识别当前身份，请重新登录。" };

  const value = formData.get("body");
  const body = typeof value === "string" ? value.trim() : "";
  if (!body) return { error: "请输入评论内容。" };
  if (body.length > MAX_COMMENT_LENGTH || body.includes("\0")) {
    return { error: "请输入不超过 2,000 个字符的有效文本。" };
  }

  try {
    if (!insertEntryComment(notebookSlug, entryId, user.id, body)) {
      return { error: "只有已发布的日记可以评论。" };
    }
  } catch (error) {
    console.error("Could not add diary comment:", error);
    return { error: "评论保存失败，请重试。" };
  }

  revalidatePath(`/diary/${notebookSlug}/entries/${entryId}`);
  return { error: "" };
}

export async function deleteEntryCommentAction(
  notebookSlug: string,
  entryId: string,
  commentId: string
): Promise<CommentFormState> {
  const user = await getCommentActor();
  if (!user) return { error: "无法识别当前身份，请重新登录。" };

  try {
    if (!deleteOwnEntryComment(notebookSlug, entryId, commentId, user.id)) {
      return { error: "只能删除自己的评论。" };
    }
  } catch (error) {
    console.error("Could not delete diary comment:", error);
    return { error: "删除评论失败，请重试。" };
  }

  revalidatePath(`/diary/${notebookSlug}/entries/${entryId}`);
  return { error: "" };
}
