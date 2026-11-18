"use client";

import { useI18n } from "@/components/LocaleProvider";
import { useActionState } from "react";
import {
  loginToDiary,
  type LoginActionState,
} from "@/app/diary/login/actions";
import { LogIn } from "lucide-react";

const INITIAL_STATE: LoginActionState = {
  error: "",
};

interface LoginFormProps {
  isConfigured: boolean;
  users: Array<{
    slug: string;
    name: string;
    color: string;
  }>;
}

export default function LoginForm({ isConfigured, users }: LoginFormProps) {
  const { t } = useI18n();
  const [state, formAction, isPending] = useActionState(
    loginToDiary,
    INITIAL_STATE
  );

  return (
    <form action={formAction} className="mt-8 space-y-4">
      <label className="block space-y-2">
        <span className="text-sm text-stone-500">{t("当前身份")}</span>
        <select
          name="identity"
          disabled={!isConfigured || isPending}
          className="w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-base text-stone-900 outline-none transition focus:border-rose-300 focus:ring-4 focus:ring-rose-100 disabled:cursor-not-allowed disabled:bg-stone-100"
        >
          {users.map((user) => (
            <option key={user.slug} value={user.slug}>
              {user.name}
            </option>
          ))}
        </select>
      </label>

      <label htmlFor="diary-password" className="block space-y-2">
        <span className="text-sm text-stone-500">{t("共享密码")}</span>
        <input
          id="diary-password"
          name="password"
          type="password"
          autoComplete="current-password"
          disabled={!isConfigured || isPending}
          placeholder={t("输入你们的小空间密码")}
          className="w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-base text-stone-900 outline-none transition focus:border-rose-300 focus:ring-4 focus:ring-rose-100 disabled:cursor-not-allowed disabled:bg-stone-100"
        />
      </label>

      {state.error && (
        <p className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {t(state.error)}
        </p>
      )}

      <button
        type="submit"
        disabled={!isConfigured || isPending}
        className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-stone-900 px-5 py-3 text-base font-semibold text-white shadow-sm transition hover:bg-stone-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <LogIn className="h-4 w-4" aria-hidden="true" />
        {isPending ? t("正在进入...") : t("进入日记")}
      </button>
    </form>
  );
}
