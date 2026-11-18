import { getI18n } from "@/lib/i18n-server";
import Link from "next/link";
import { notFound } from "next/navigation";
import DiaryTopBar from "@/features/diary/components/DiaryTopBar";
import EntryForm from "@/features/diary/components/EntryForm";
import {
  getDiaryUserBySlug,
  getEntryById,
} from "@/features/diary/repository";
import { getDiaryIdentitySlug, requireDiaryAuth } from "@/lib/diary-auth";

interface EditEntryPageProps {
  params: Promise<{
    notebookSlug: string;
    entryId: string;
  }>;
}

export default async function EditEntryPage({ params }: EditEntryPageProps) {
  const { t } = await getI18n();
  await requireDiaryAuth();
  const { notebookSlug, entryId } = await params;
  const entry = getEntryById(entryId);
  const currentUser = getDiaryUserBySlug(await getDiaryIdentitySlug());

  if (!entry || entry.notebook.slug !== notebookSlug) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-[#fbfaf7] text-stone-900">
      <DiaryTopBar />
      <div className="mx-auto w-full max-w-5xl px-5 py-8">
        <Link
          href={`/diary/${entry.notebook.slug}/entries/${entry.id}`}
          className="text-sm font-semibold text-stone-500"
        >
          {t("返回日记")}
        </Link>
        <h1 className="mt-5 text-4xl font-bold">{t("编辑日记")}</h1>
        <div className="mt-8">
          <EntryForm
            mode="edit"
            notebookSlug={entry.notebook.slug}
            currentUser={currentUser}
            entry={entry}
          />
        </div>
      </div>
    </main>
  );
}
