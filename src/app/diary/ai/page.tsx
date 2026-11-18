import { getI18n } from "@/lib/i18n-server";
import type { Translate } from "@/lib/i18n";
import Link from "next/link";
import {
  runConflictAgentAction,
  runTimelineAgentAction,
  runWishlistAgentAction,
} from "@/features/diary/ai/actions";
import type {
  ConflictReviewResult,
  TimelineResult,
  WishlistPlanResult,
} from "@/features/diary/ai/schemas";
import DiaryTopBar from "@/features/diary/components/DiaryTopBar";
import MarkdownPreview from "@/features/diary/components/MarkdownPreview";
import { formatDiaryDate } from "@/features/diary/format";
import {
  listAiArtifacts,
  type DiaryAiArtifact,
} from "@/features/diary/repository";
import {
  importConflictReviewFromArtifactAction,
  importTimelineItemFromArtifactAction,
  importWishFromArtifactAction,
} from "@/features/diary/structured-actions";
import { requireDiaryAuth } from "@/lib/diary-auth";
import {
  ArrowLeft,
  Bot,
  CalendarClock,
  HeartHandshake,
  ListChecks,
  PlusCircle,
  WandSparkles,
} from "lucide-react";

const AGENTS = [
  {
    type: "timeline",
    title: "未来时间线",
    description: "读取未来规划日记，整理阶段、日期和不确定性。",
    action: runTimelineAgentAction,
    icon: CalendarClock,
  },
  {
    type: "wishlist",
    title: "愿望实现计划",
    description: "读取愿望清单，拆成下一步、预算、时机和难度。",
    action: runWishlistAgentAction,
    icon: ListChecks,
  },
  {
    type: "conflict",
    title: "分歧复盘",
    description: "读取吵架分歧，结合本地关系知识库整理修复建议。",
    action: runConflictAgentAction,
    icon: HeartHandshake,
  },
] as const;

function parseArtifactContent<T>(artifact: DiaryAiArtifact) {
  try {
    return JSON.parse(artifact.contentJson) as T;
  } catch {
    return null;
  }
}

function ArtifactImportPanel({ artifact, t }: { artifact: DiaryAiArtifact; t: Translate }) {
  if (artifact.type === "wishlist") {
    const content = parseArtifactContent<WishlistPlanResult>(artifact);
    const plans = content?.plans ?? [];

    return (
      <div className="border-b border-stone-200 pb-6">
        <h3 className="text-base font-bold">{t("确认后保存到愿望进度")}</h3>
        <p className="mt-2 text-sm leading-6 text-stone-600">
          {t("这里是 AI 从愿望日记中整理出的候选愿望。保存后才会进入结构化清单。")}
        </p>
        <div className="mt-4 space-y-4">
          {plans.length === 0 ? (
            <p className="text-sm text-stone-500">{t("这份结果没有可导入的愿望。")}</p>
          ) : (
            plans.map((plan, index) => (
              <div key={`${plan.wish}-${index}`} className="border-t border-stone-100 pt-4">
                <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                  <div>
                    <h4 className="text-lg font-bold">{plan.wish}</h4>
                    <p className="mt-2 text-sm leading-6 text-stone-600">
                      {t("下一步：")}{plan.nextStep}
                    </p>
                    <p className="mt-1 text-xs font-medium text-stone-400">
                      {t("难度")} {plan.effort} · {t("预算")} {plan.budget} · {t("时机")}{" "}
                      {plan.timing}
                    </p>
                  </div>
                  <form action={importWishFromArtifactAction}>
                    <input type="hidden" name="artifactId" value={artifact.id} />
                    <input type="hidden" name="itemIndex" value={index} />
                    <button
                      type="submit"
                      className="inline-flex w-fit items-center gap-2 rounded-lg bg-stone-900 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-stone-700"
                    >
                      <PlusCircle className="h-4 w-4" aria-hidden="true" />
                      {t("保存为愿望")}
                    </button>
                  </form>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    );
  }

  if (artifact.type === "timeline") {
    const content = parseArtifactContent<TimelineResult>(artifact);
    const items = content?.items ?? [];

    return (
      <div className="border-b border-stone-200 pb-6">
        <h3 className="text-base font-bold">{t("确认后保存到未来时间线")}</h3>
        <p className="mt-2 text-sm leading-6 text-stone-600">
          {t("时间线节点会以计划中状态保存，并保留这份 AI 结果作为来源。")}
        </p>
        <div className="mt-4 space-y-4">
          {items.length === 0 ? (
            <p className="text-sm text-stone-500">{t("这份结果没有可导入的节点。")}</p>
          ) : (
            items.map((item, index) => (
              <div key={`${item.title}-${index}`} className="border-t border-stone-100 pt-4">
                <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-stone-400">
                      {item.date || t("未定")}
                    </p>
                    <h4 className="mt-1 text-lg font-bold">{item.title}</h4>
                    <p className="mt-2 text-sm leading-6 text-stone-600">
                      {item.description}
                    </p>
                  </div>
                  <form action={importTimelineItemFromArtifactAction}>
                    <input type="hidden" name="artifactId" value={artifact.id} />
                    <input type="hidden" name="itemIndex" value={index} />
                    <button
                      type="submit"
                      className="inline-flex w-fit items-center gap-2 rounded-lg bg-stone-900 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-stone-700"
                    >
                      <PlusCircle className="h-4 w-4" aria-hidden="true" />
                      {t("保存为节点")}
                    </button>
                  </form>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    );
  }

  if (artifact.type === "conflict") {
    const content = parseArtifactContent<ConflictReviewResult>(artifact);

    return (
      <div className="border-b border-stone-200 pb-6">
        <h3 className="text-base font-bold">{t("确认后保存到分歧复盘台")}</h3>
        <p className="mt-2 text-sm leading-6 text-stone-600">
          {t("AI 复盘会被转换成事实、感受、需要、修复动作和下次沟通。")}
        </p>
        {content ? (
          <form action={importConflictReviewFromArtifactAction} className="mt-4">
            <input type="hidden" name="artifactId" value={artifact.id} />
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-lg bg-stone-900 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-stone-700"
            >
              <PlusCircle className="h-4 w-4" aria-hidden="true" />
              {t("保存为复盘")}
            </button>
          </form>
        ) : (
          <p className="mt-4 text-sm text-stone-500">{t("这份结果无法导入。")}</p>
        )}
      </div>
    );
  }

  return null;
}

interface DiaryAiPageProps {
  searchParams: Promise<{
    artifact?: string;
    error?: string;
  }>;
}

export default async function DiaryAiPage({ searchParams }: DiaryAiPageProps) {
  const { t, locale } = await getI18n();
  await requireDiaryAuth();
  const { artifact: artifactId, error } = await searchParams;
  const artifacts = listAiArtifacts();
  const selectedArtifact =
    artifacts.find((artifact) => artifact.id === artifactId) ?? artifacts[0];

  return (
    <main className="min-h-screen bg-[#fbfaf7] text-stone-900">
      <DiaryTopBar />
      <div className="mx-auto w-full max-w-6xl px-5 py-8">
        <Link
          href="/diary"
          className="inline-flex items-center gap-2 text-sm font-semibold text-stone-500 transition hover:text-stone-900"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {t("返回日记本")}
        </Link>
        <h1 className="mt-5 flex items-center gap-3 text-4xl font-bold">
          <Bot className="h-9 w-9 text-rose-500" aria-hidden="true" />
          {t("AI 助手")}
        </h1>
        <p className="mt-4 max-w-3xl text-base leading-7 text-stone-600">
          {t("AI 会读取对应日记本的已记录日记，生成一份可查看的结果。它不会自动修改你的原始日记；确认后可以手动保存到结构化工具。")}
        </p>

        {error && (
          <div className="mt-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {t(error)}
          </div>
        )}

        <div className="mt-8 grid gap-4 lg:grid-cols-3">
          {AGENTS.map((agent) => {
            const Icon = agent.icon;
            return (
              <form
                key={agent.type}
                action={agent.action}
                className="rounded-lg border border-stone-200 bg-white p-5 shadow-sm"
              >
                <h2 className="flex items-center gap-2 text-xl font-bold">
                  <Icon className="h-5 w-5 text-stone-500" aria-hidden="true" />
                  {t(agent.title)}
                </h2>
                <p className="mt-3 min-h-[4.5rem] text-sm leading-6 text-stone-600">
                  {t(agent.description)}
                </p>
                <button
                  type="submit"
                  className="mt-5 inline-flex items-center gap-2 rounded-lg bg-stone-900 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-stone-700"
                >
                  <WandSparkles className="h-4 w-4" aria-hidden="true" />
                  {t("生成")}
                </button>
              </form>
            );
          })}
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-[280px_1fr]">
          <aside className="space-y-3">
            <h2 className="text-sm font-semibold uppercase tracking-[0.18em] text-stone-400">
              {t("历史结果")}
            </h2>
            {artifacts.length === 0 ? (
              <div className="rounded-xl border border-dashed border-stone-300 bg-white px-4 py-8 text-center text-sm text-stone-500">
                {t("还没有 AI 结果。")}
              </div>
            ) : (
              artifacts.map((artifact) => (
                <Link
                  key={artifact.id}
                  href={`/diary/ai?artifact=${artifact.id}`}
                  className={`block rounded-xl border px-4 py-3 transition ${
                    selectedArtifact?.id === artifact.id
                      ? "border-stone-900 bg-stone-900 text-white"
                      : "border-stone-200 bg-white text-stone-700 hover:border-stone-300 hover:bg-stone-50"
                  }`}
                >
                  <p className="text-sm font-bold">{artifact.title}</p>
                  <p className="mt-1 text-xs opacity-70">
                    {formatDiaryDate(artifact.createdAt, locale)}
                  </p>
                </Link>
              ))
            )}
          </aside>

          <section className="rounded-xl border border-stone-200 bg-white p-5">
            {selectedArtifact ? (
              <>
                <div className="border-b border-stone-200 pb-5">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-stone-400">
                    {t(AGENTS.find((agent) => agent.type === selectedArtifact.type)?.title ?? selectedArtifact.type)}
                  </p>
                  <h2 className="mt-2 text-3xl font-bold">
                    {selectedArtifact.title}
                  </h2>
                </div>
                <div className="pt-6">
                  <ArtifactImportPanel artifact={selectedArtifact} t={t} />
                </div>
                <div className="pt-6">
                  <MarkdownPreview locale={locale} content={selectedArtifact.markdown} />
                </div>
              </>
            ) : (
              <p className="py-16 text-center text-stone-500">
                {t("选择一个 agent 生成第一份结果。")}
              </p>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
