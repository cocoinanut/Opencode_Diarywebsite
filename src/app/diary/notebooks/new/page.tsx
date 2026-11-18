import { getI18n } from "@/lib/i18n-server";
import Link from "next/link";
import DiaryTopBar from "@/features/diary/components/DiaryTopBar";
import NotebookForm from "@/features/diary/components/NotebookForm";
import { requireDiaryAuth } from "@/lib/diary-auth";

export default async function NewNotebookPage() {
  const { t } = await getI18n();
  await requireDiaryAuth();

  return (
    <main className="min-h-screen bg-[#fbfaf7] text-stone-900">
      <DiaryTopBar />
      <div className="mx-auto w-full max-w-3xl px-5 py-8">
        <Link href="/diary" className="text-sm font-semibold text-stone-500">
          {t("返回日记本")}
        </Link>
        <h1 className="mt-5 text-4xl font-bold">{t("新建日记本")}</h1>
        <div className="mt-8">
          <NotebookForm />
        </div>
      </div>
    </main>
  );
}
