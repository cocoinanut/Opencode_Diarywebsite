import type { Metadata } from "next";
import { getI18n } from "@/lib/i18n-server";
import "katex/dist/katex.min.css";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: "Cocoinanut Diary", description: t("记录两个人生活的私人日记空间") };
}

export default function DiaryLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
