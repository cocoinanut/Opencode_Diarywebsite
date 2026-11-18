import { translator, type Locale } from "@/lib/i18n";
import ReactMarkdown from "react-markdown";
import rehypeKatex from "rehype-katex";
import rehypeRaw from "rehype-raw";
import rehypeSanitize from "rehype-sanitize";
import remarkBreaks from "remark-breaks";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";

interface MarkdownPreviewProps {
  content: string;
  locale: Locale;
}

export default function MarkdownPreview({ content, locale }: MarkdownPreviewProps) {
  const t = translator(locale);
  if (!content.trim()) {
    return <p className="text-stone-400">{t("还没有正文。")}</p>;
  }

  return (
    <div className="markdown-body text-base leading-8 text-stone-800">
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkMath, remarkBreaks]}
        rehypePlugins={[rehypeRaw, rehypeSanitize, rehypeKatex]}
        components={{
          h1: ({ children }) => (
            <h1 className="mt-8 border-b border-stone-200 pb-3 text-3xl font-bold leading-tight text-stone-950 first:mt-0">
              {children}
            </h1>
          ),
          h2: ({ children }) => (
            <h2 className="mt-8 border-b border-stone-100 pb-2 text-2xl font-bold leading-tight text-stone-950 first:mt-0">
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3 className="mt-7 text-xl font-bold leading-tight text-stone-950 first:mt-0">
              {children}
            </h3>
          ),
          h4: ({ children }) => (
            <h4 className="mt-6 text-lg font-bold leading-tight text-stone-900 first:mt-0">
              {children}
            </h4>
          ),
          h5: ({ children }) => (
            <h5 className="mt-5 text-base font-bold leading-tight text-stone-800 first:mt-0">
              {children}
            </h5>
          ),
          h6: ({ children }) => (
            <h6 className="mt-5 text-sm font-bold uppercase leading-tight tracking-[0.12em] text-stone-500 first:mt-0">
              {children}
            </h6>
          ),
          p: ({ children }) => <p className="my-5">{children}</p>,
          ul: ({ children }) => (
            <ul className="my-5 list-disc space-y-2 pl-6 marker:text-stone-400">
              {children}
            </ul>
          ),
          ol: ({ children }) => (
            <ol className="my-5 list-decimal space-y-2 pl-6 marker:text-stone-400">
              {children}
            </ol>
          ),
          li: ({ children }) => <li className="pl-1">{children}</li>,
          blockquote: ({ children }) => (
            <blockquote className="my-6 border-l-4 border-rose-200 bg-rose-50/50 py-1 pl-4 text-stone-600">
              {children}
            </blockquote>
          ),
          code: ({ className, children }) => {
            const isBlockCode = /language-/.test(className ?? "");
            return (
              <code
                className={
                  isBlockCode
                    ? "font-mono text-sm"
                    : "rounded-md bg-stone-100 px-1.5 py-0.5 font-mono text-[0.92em] text-stone-900"
                }
              >
                {children}
              </code>
            );
          },
          pre: ({ children }) => (
            <pre className="my-6 overflow-x-auto rounded-lg bg-stone-950 p-4 text-sm leading-6 text-stone-50 shadow-sm">
              {children}
            </pre>
          ),
          a: ({ href, children }) => (
            <a
              href={href}
              className="font-medium text-sky-700 underline decoration-sky-200 underline-offset-4"
              target="_blank"
              rel="noreferrer"
            >
              {children}
            </a>
          ),
          img: ({ src, alt }) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={src ?? ""}
              alt={alt ?? ""}
              className="my-6 max-h-[560px] w-auto rounded-lg border border-stone-200 object-contain shadow-sm"
            />
          ),
          table: ({ children }) => (
            <div className="my-6 overflow-x-auto rounded-lg border border-stone-200">
              <table className="min-w-full border-collapse text-left text-sm">
                {children}
              </table>
            </div>
          ),
          thead: ({ children }) => (
            <thead className="bg-stone-100 text-stone-700">{children}</thead>
          ),
          th: ({ children }) => (
            <th className="border-b border-stone-200 px-4 py-3 font-semibold">
              {children}
            </th>
          ),
          td: ({ children }) => (
            <td className="border-b border-stone-100 px-4 py-3 align-top">
              {children}
            </td>
          ),
          hr: () => <hr className="my-8 border-stone-200" />,
          del: ({ children }) => (
            <del className="text-stone-500 decoration-stone-400">{children}</del>
          ),
          input: ({ checked, type }) => {
            if (type !== "checkbox") {
              return <input type={type} />;
            }

            return (
              <input
                type="checkbox"
                checked={Boolean(checked)}
                readOnly
                className="mr-2 h-4 w-4 rounded border-stone-300 accent-stone-900"
              />
            );
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
