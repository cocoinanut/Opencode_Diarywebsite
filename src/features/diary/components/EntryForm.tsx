"use client";

import { useI18n } from "@/components/LocaleProvider";
import { useActionState, useRef, useState } from "react";
import {
  createEntryAction,
  updateEntryAction,
  type DiaryFormState,
} from "@/features/diary/actions";
import { toDateInputValue } from "@/features/diary/format";
import MarkdownPreview from "./MarkdownPreview";
import {
  Bold,
  Code2,
  Eye,
  ImagePlus,
  Italic,
  List,
  ListChecks,
  ListOrdered,
  MessageSquareQuote,
  PencilLine,
  Save,
  Table2,
} from "lucide-react";

const INITIAL_STATE: DiaryFormState = { error: "" };

interface EntryFormProps {
  mode: "create" | "edit";
  notebookSlug: string;
  currentUser?: {
    slug: string;
    name: string;
  } | null;
  entry?: {
    id: string;
    title: string;
    content: string;
    mood: string;
    author: string;
    status: string;
    entryDate: string;
    tags: string[];
  };
}

export default function EntryForm({
  mode,
  notebookSlug,
  currentUser,
  entry,
}: EntryFormProps) {
  const { t, locale } = useI18n();
  const action = mode === "create" ? createEntryAction : updateEntryAction;
  const [state, formAction, isPending] = useActionState(action, INITIAL_STATE);
  const [content, setContent] = useState(entry?.content ?? "");
  const [tab, setTab] = useState<"write" | "preview">("write");
  const [uploadError, setUploadError] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  function insertMarkdown(markdown: string) {
    const textarea = textareaRef.current;
    if (!textarea) {
      setContent((current) => `${current}${current ? "\n\n" : ""}${markdown}`);
      setTab("write");
      return;
    }

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const before = content.slice(0, start);
    const after = content.slice(end);
    const prefix = before && !before.endsWith("\n") ? "\n\n" : "";
    const suffix = after && !after.startsWith("\n") ? "\n\n" : "";
    const nextContent = `${before}${prefix}${markdown}${suffix}${after}`;
    setContent(nextContent);
    setTab("write");

    window.requestAnimationFrame(() => {
      textarea.focus();
      const position = before.length + prefix.length + markdown.length;
      textarea.setSelectionRange(position, position);
    });
  }

  function replaceSelection(
    replacement: string,
    selectionStart?: number,
    selectionEnd?: number
  ) {
    const textarea = textareaRef.current;
    if (!textarea) {
      setContent((current) => `${current}${current ? "\n\n" : ""}${replacement}`);
      setTab("write");
      return;
    }

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const nextContent = `${content.slice(0, start)}${replacement}${content.slice(end)}`;
    setContent(nextContent);
    setTab("write");

    window.requestAnimationFrame(() => {
      textarea.focus();
      const nextStart = start + (selectionStart ?? replacement.length);
      const nextEnd = start + (selectionEnd ?? replacement.length);
      textarea.setSelectionRange(nextStart, nextEnd);
    });
  }

  function wrapSelection(before: string, after: string, placeholder: string) {
    const textarea = textareaRef.current;
    const start = textarea?.selectionStart ?? content.length;
    const end = textarea?.selectionEnd ?? content.length;
    const selected = content.slice(start, end) || placeholder;
    replaceSelection(
      `${before}${selected}${after}`,
      before.length,
      before.length + selected.length
    );
  }

  function insertSnippet(snippet: string) {
    const textarea = textareaRef.current;
    const before = textarea ? content.slice(0, textarea.selectionStart) : content;
    const prefix = before && !before.endsWith("\n") ? "\n\n" : "";
    replaceSelection(`${prefix}${snippet}`);
  }

  const markdownTools = [
    {
      label: t("加粗"),
      icon: Bold,
      action: () => wrapSelection("**", "**", t("加粗文字")),
    },
    {
      label: t("斜体"),
      icon: Italic,
      action: () => wrapSelection("*", "*", t("斜体文字")),
    },
    {
      label: t("引用"),
      icon: MessageSquareQuote,
      action: () => insertSnippet(t("> 想说的话")),
    },
    {
      label: t("无序列表"),
      icon: List,
      action: () => insertSnippet(t("- 第一项\n- 第二项")),
    },
    {
      label: t("有序列表"),
      icon: ListOrdered,
      action: () => insertSnippet(t("1. 第一项\n2. 第二项")),
    },
    {
      label: t("任务列表"),
      icon: ListChecks,
      action: () => insertSnippet(t("- [ ] 待完成\n- [x] 已完成")),
    },
    {
      label: t("代码块"),
      icon: Code2,
      action: () => insertSnippet(t("```text\n写一点代码或片段\n```")),
    },
    {
      label: t("表格"),
      icon: Table2,
      action: () =>
        insertSnippet(t("| 项目 | 备注 |\n| --- | --- |\n| 例子 | 内容 |")),
    },
  ];

  async function handleUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    setUploadError("");
    setIsUploading(true);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/diary/uploads", {
        method: "POST",
        body: formData,
      });
      const data = await response.json();

      if (!response.ok) {
        setUploadError(data.error || t("图片上传失败。"));
        return;
      }

      insertMarkdown(data.markdown);
    } catch {
      setUploadError(t("网络错误，图片没有传上去。"));
    } finally {
      setIsUploading(false);
      event.target.value = "";
    }
  }

  return (
    <form action={formAction} className="space-y-6">
      <input type="hidden" name="notebookSlug" value={notebookSlug} />
      <input type="hidden" name="authorUserSlug" value={currentUser?.slug ?? ""} />
      {entry && <input type="hidden" name="entryId" value={entry.id} />}

      <div className="grid gap-5 md:grid-cols-[1fr_180px]">
        <label className="space-y-2">
          <span className="text-sm font-medium text-stone-600">{t("标题")}</span>
          <input
            name="title"
            defaultValue={entry?.title}
            maxLength={80}
            className="w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-stone-900 outline-none transition focus:border-rose-300 focus:ring-4 focus:ring-rose-100"
          />
        </label>
        <label className="space-y-2">
          <span className="text-sm font-medium text-stone-600">{t("日期")}</span>
          <input
            name="entryDate"
            type="date"
            defaultValue={toDateInputValue(entry?.entryDate)}
            className="w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-stone-900 outline-none transition focus:border-rose-300 focus:ring-4 focus:ring-rose-100"
          />
        </label>
      </div>

      <div className="grid gap-5 md:grid-cols-3">
        <label className="space-y-2">
          <span className="text-sm font-medium text-stone-600">{t("作者")}</span>
          <input
            name="author"
            defaultValue={entry?.author || currentUser?.name}
            maxLength={24}
            className="w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-stone-900 outline-none transition focus:border-rose-300 focus:ring-4 focus:ring-rose-100"
          />
        </label>
        <label className="space-y-2">
          <span className="text-sm font-medium text-stone-600">{t("心情")}</span>
          <input
            name="mood"
            defaultValue={entry?.mood}
            maxLength={32}
            className="w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-stone-900 outline-none transition focus:border-rose-300 focus:ring-4 focus:ring-rose-100"
          />
        </label>
        <label className="space-y-2">
          <span className="text-sm font-medium text-stone-600">{t("状态")}</span>
          <select
            name="status"
            defaultValue={entry?.status ?? "published"}
            className="w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-stone-900 outline-none transition focus:border-rose-300 focus:ring-4 focus:ring-rose-100"
          >
            <option value="published">{t("已记录")}</option>
            <option value="draft">{t("草稿")}</option>
          </select>
        </label>
      </div>

      <label className="space-y-2">
        <span className="text-sm font-medium text-stone-600">{t("标签")}</span>
        <input
          name="tags"
          defaultValue={entry?.tags.join("，")}
          className="w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-stone-900 outline-none transition focus:border-rose-300 focus:ring-4 focus:ring-rose-100"
        />
      </label>

      <section className="overflow-hidden rounded-xl border border-stone-200 bg-white">
        <div className="flex flex-col gap-3 border-b border-stone-200 bg-stone-50 p-2 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex w-fit rounded-lg bg-stone-200/70 p-1">
            <button
              type="button"
              onClick={() => setTab("write")}
              className={`inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-semibold transition ${
                tab === "write"
                  ? "bg-white text-stone-900 shadow-sm"
                  : "text-stone-500 hover:text-stone-800"
              }`}
            >
              <PencilLine className="h-4 w-4" aria-hidden="true" />
              {t("书写")}
            </button>
            <button
              type="button"
              onClick={() => setTab("preview")}
              className={`inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-semibold transition ${
                tab === "preview"
                  ? "bg-white text-stone-900 shadow-sm"
                  : "text-stone-500 hover:text-stone-800"
              }`}
            >
              <Eye className="h-4 w-4" aria-hidden="true" />
              {t("预览")}
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {markdownTools.map((tool) => {
              const Icon = tool.icon;
              return (
                <button
                  key={tool.label}
                  type="button"
                  title={tool.label}
                  aria-label={tool.label}
                  onClick={tool.action}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-stone-200 bg-white text-stone-600 shadow-sm transition hover:border-stone-300 hover:bg-stone-50 hover:text-stone-900"
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </button>
              );
            })}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              onChange={handleUpload}
              className="hidden"
            />
            <button
              type="button"
              disabled={isUploading}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 rounded-lg border border-stone-200 bg-white px-4 py-2 text-sm font-semibold text-stone-700 shadow-sm transition hover:border-stone-300 hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <ImagePlus className="h-4 w-4" aria-hidden="true" />
              {isUploading ? t("上传中...") : t("插入图片")}
            </button>
          </div>
        </div>
        {tab === "write" ? (
          <textarea
            ref={textareaRef}
            name="content"
            value={content}
            onChange={(event) => setContent(event.target.value)}
            rows={18}
            className="block w-full resize-y border-0 bg-white px-4 py-4 font-mono text-sm leading-7 text-stone-900 outline-none"
          />
        ) : (
          <>
            <input type="hidden" name="content" value={content} />
            <div className="min-h-[28rem] px-5 py-5">
              <MarkdownPreview locale={locale} content={content} />
            </div>
          </>
        )}
      </section>

      {uploadError && (
        <p className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {t(uploadError)}
        </p>
      )}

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
        {isPending ? t("正在保存...") : mode === "create" ? t("保存日记") : t("保存修改")}
      </button>
    </form>
  );
}
