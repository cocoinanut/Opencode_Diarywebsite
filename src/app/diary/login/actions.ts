"use server";

import {
  clearDiarySession,
  isDiaryAuthConfigured,
  setDiarySession,
  verifyDiaryPassword,
} from "@/lib/diary-auth";
import { redirect } from "next/navigation";

export interface LoginActionState {
  error: string;
}

export async function loginToDiary(
  _state: LoginActionState,
  formData: FormData
): Promise<LoginActionState> {
  if (!isDiaryAuthConfigured()) {
    return {
      error: "还没有配置 DIARY_PASSWORD，先在环境变量里设置共享密码。",
    };
  }

  const password = formData.get("password");
  const identity = formData.get("identity");
  if (typeof password !== "string" || !verifyDiaryPassword(password)) {
    return { error: "密码不对，再试一次。" };
  }

  await setDiarySession(typeof identity === "string" ? identity : "harvey");
  redirect("/diary");
}

export async function logoutFromDiary() {
  await clearDiarySession();
  redirect("/diary/login");
}
