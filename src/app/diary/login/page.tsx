import { getI18n } from "@/lib/i18n-server";
import LanguageSelector from "@/components/LanguageSelector";
import LoginForm from "@/features/diary/components/LoginForm";
import { ensureDefaultNotebooks } from "@/features/diary/defaults";
import { listDiaryUsers } from "@/features/diary/repository";
import {
  isDiaryAuthenticated,
  isDiaryAuthConfigured,
} from "@/lib/diary-auth";
import { redirect } from "next/navigation";

export default async function DiaryLoginPage() {
  const { t, locale } = await getI18n();
  if (await isDiaryAuthenticated()) {
    redirect("/diary");
  }

  const isConfigured = isDiaryAuthConfigured();
  await ensureDefaultNotebooks();
  const users = listDiaryUsers();

  return (
    <main className="min-h-screen bg-[#fbfaf7] px-5 py-8 text-stone-900">
      <div className="mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-md flex-col justify-center">
        <div className="mb-5 self-end"><LanguageSelector locale={locale} /></div>
        <p className="text-sm font-medium uppercase tracking-[0.24em] text-rose-500">
          Cocoinanut
        </p>
        <h1 className="mt-4 text-4xl font-bold leading-tight">
          {t("进入你们的生活日记")}
        </h1>
        <p className="mt-4 text-base leading-7 text-stone-600">
          {t("这里会存放愿望清单、日记随笔、未来计划，以及那些需要慢慢说清楚的小分歧。")}
        </p>

        {!isConfigured && (
          <div className="mt-8 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-800">
            {t("当前还没有设置")} <code>DIARY_PASSWORD</code>{locale === "en" && " "}{t("，登录入口已暂时关闭。")}
          </div>
        )}

        <LoginForm isConfigured={isConfigured} users={users} />
      </div>
    </main>
  );
}
