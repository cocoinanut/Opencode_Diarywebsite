"use server";

import {
  archiveNotebook,
  createNotebook,
  createEntry,
  deleteAttachmentRecord,
  deleteEntry,
  getAttachmentById,
  permanentlyDeleteNotebook,
  restoreNotebook,
  updateEntry,
  updateNotebook,
} from "./repository";
import { unlink } from "node:fs/promises";
import path from "node:path";
import { requireDiaryAuth } from "@/lib/diary-auth";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export interface DiaryFormState {
  error: string;
}

function parseTags(value: FormDataEntryValue | null) {
  if (typeof value !== "string") {
    return [];
  }

  return value
    .split(/[,，\n]/g)
    .map((tag) => tag.trim())
    .filter(Boolean);
}

function getString(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : "保存失败，请再试一次。";
}

export async function createNotebookAction(
  _state: DiaryFormState,
  formData: FormData
): Promise<DiaryFormState> {
  await requireDiaryAuth();

  let slug = "";
  try {
    slug = createNotebook({
      name: getString(formData, "name"),
      slug: getString(formData, "slug"),
      description: getString(formData, "description"),
      color: getString(formData, "color"),
    });
  } catch (error) {
    return { error: getErrorMessage(error) };
  }

  revalidatePath("/diary");
  redirect(`/diary/${slug}`);
}

export async function updateNotebookAction(
  _state: DiaryFormState,
  formData: FormData
): Promise<DiaryFormState> {
  await requireDiaryAuth();
  const originalSlug = getString(formData, "originalSlug");

  let slug = "";
  try {
    slug = updateNotebook({
      originalSlug,
      name: getString(formData, "name"),
      slug: getString(formData, "slug"),
      description: getString(formData, "description"),
      color: getString(formData, "color"),
    });
  } catch (error) {
    return { error: getErrorMessage(error) };
  }

  revalidatePath("/diary");
  revalidatePath(`/diary/${originalSlug}`);
  revalidatePath(`/diary/${originalSlug}/settings`);
  redirect(`/diary/${slug}`);
}

export async function createEntryAction(
  _state: DiaryFormState,
  formData: FormData
): Promise<DiaryFormState> {
  await requireDiaryAuth();
  const notebookSlug = getString(formData, "notebookSlug");

  let entryId = "";
  try {
    entryId = createEntry({
      notebookSlug,
      title: getString(formData, "title"),
      content: getString(formData, "content"),
      mood: getString(formData, "mood"),
      author: getString(formData, "author"),
      authorUserSlug: getString(formData, "authorUserSlug"),
      status: getString(formData, "status"),
      entryDate: getString(formData, "entryDate"),
      tags: parseTags(formData.get("tags")),
    });
  } catch (error) {
    return { error: getErrorMessage(error) };
  }

  revalidatePath("/diary");
  revalidatePath(`/diary/${notebookSlug}`);
  redirect(`/diary/${notebookSlug}/entries/${entryId}`);
}

export async function updateEntryAction(
  _state: DiaryFormState,
  formData: FormData
): Promise<DiaryFormState> {
  await requireDiaryAuth();
  const notebookSlug = getString(formData, "notebookSlug");
  const entryId = getString(formData, "entryId");

  try {
    updateEntry(entryId, {
      notebookSlug,
      title: getString(formData, "title"),
      content: getString(formData, "content"),
      mood: getString(formData, "mood"),
      author: getString(formData, "author"),
      authorUserSlug: getString(formData, "authorUserSlug"),
      status: getString(formData, "status"),
      entryDate: getString(formData, "entryDate"),
      tags: parseTags(formData.get("tags")),
    });
  } catch (error) {
    return { error: getErrorMessage(error) };
  }

  revalidatePath("/diary");
  revalidatePath(`/diary/${notebookSlug}`);
  revalidatePath(`/diary/${notebookSlug}/entries/${entryId}`);
  redirect(`/diary/${notebookSlug}/entries/${entryId}`);
}

export async function deleteEntryAction(formData: FormData) {
  await requireDiaryAuth();
  const notebookSlug = getString(formData, "notebookSlug");
  const entryId = getString(formData, "entryId");

  deleteEntry(entryId);
  revalidatePath("/diary");
  revalidatePath(`/diary/${notebookSlug}`);
  redirect(`/diary/${notebookSlug}`);
}

export async function archiveNotebookAction(formData: FormData) {
  await requireDiaryAuth();
  const notebookSlug = getString(formData, "notebookSlug");

  archiveNotebook(notebookSlug);
  revalidatePath("/diary");
  revalidatePath(`/diary/${notebookSlug}`);
  redirect("/diary");
}

export async function restoreNotebookAction(formData: FormData) {
  await requireDiaryAuth();
  const notebookSlug = getString(formData, "notebookSlug");

  restoreNotebook(notebookSlug);
  revalidatePath("/diary");
  revalidatePath("/diary/notebooks/archived");
  revalidatePath(`/diary/${notebookSlug}`);
  redirect(`/diary/${notebookSlug}`);
}

export async function permanentlyDeleteNotebookAction(formData: FormData) {
  await requireDiaryAuth();
  const notebookSlug = getString(formData, "notebookSlug");

  permanentlyDeleteNotebook(notebookSlug);
  revalidatePath("/diary");
  revalidatePath("/diary/notebooks/archived");
  redirect("/diary");
}

export async function deleteAttachmentAction(formData: FormData) {
  await requireDiaryAuth();
  const attachmentId = getString(formData, "attachmentId");
  const attachment = getAttachmentById(attachmentId);

  if (attachment?.url.startsWith("/uploads/diary/")) {
    const uploadPathParts = attachment.url.split("/").filter(Boolean);
    const filePath = path.join(process.cwd(), "public", ...uploadPathParts);
    try {
      await unlink(filePath);
    } catch {
      // The database record is still removed if the file was already gone.
    }
  }

  deleteAttachmentRecord(attachmentId);
  revalidatePath("/diary/media");
}
