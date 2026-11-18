import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const DIARY_SESSION_COOKIE = "cocoinanut-diary-session";
const DIARY_IDENTITY_COOKIE = "cocoinanut-diary-identity";
const DIARY_SESSION_COOKIE_PATH = "/";
const LEGACY_DIARY_SESSION_COOKIE_PATH = "/diary";
const SESSION_PAYLOAD = "diary";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 180;

function getDiaryPassword() {
  return process.env.DIARY_PASSWORD?.trim() ?? "";
}

function createSessionToken() {
  const password = getDiaryPassword();
  if (!password) {
    return "";
  }

  return createHmac("sha256", password).update(SESSION_PAYLOAD).digest("hex");
}

function safeEqual(left: string, right: string) {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);

  if (leftBuffer.length !== rightBuffer.length) {
    return false;
  }

  return timingSafeEqual(leftBuffer, rightBuffer);
}

export function isDiaryAuthConfigured() {
  return getDiaryPassword().length > 0;
}

export function verifyDiaryPassword(password: string) {
  const configuredPassword = getDiaryPassword();
  return (
    configuredPassword.length > 0 &&
    safeEqual(password.trim(), configuredPassword)
  );
}

export function verifyDiaryToken(token: string | undefined) {
  const expectedToken = createSessionToken();
  return expectedToken.length > 0 && !!token && safeEqual(token, expectedToken);
}

export async function isDiaryAuthenticated() {
  const cookieStore = await cookies();
  return verifyDiaryToken(cookieStore.get(DIARY_SESSION_COOKIE)?.value);
}

export async function getDiaryIdentitySlug() {
  const cookieStore = await cookies();
  return cookieStore.get(DIARY_IDENTITY_COOKIE)?.value ?? "harvey";
}

export async function requireDiaryAuth() {
  if (!(await isDiaryAuthenticated())) {
    redirect("/diary/login");
  }
}

export async function setDiarySession(identitySlug = "harvey") {
  const cookieStore = await cookies();
  cookieStore.set(DIARY_SESSION_COOKIE, createSessionToken(), {
    httpOnly: true,
    maxAge: SESSION_MAX_AGE_SECONDS,
    path: DIARY_SESSION_COOKIE_PATH,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });
  cookieStore.set(DIARY_IDENTITY_COOKIE, identitySlug, {
    httpOnly: true,
    maxAge: SESSION_MAX_AGE_SECONDS,
    path: DIARY_SESSION_COOKIE_PATH,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });
}

export async function clearDiarySession() {
  const cookieStore = await cookies();
  const cookieOptions = {
    httpOnly: true,
    maxAge: 0,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  } as const;

  cookieStore.set(DIARY_SESSION_COOKIE, "", {
    ...cookieOptions,
    path: DIARY_SESSION_COOKIE_PATH,
  });
  cookieStore.set(DIARY_SESSION_COOKIE, "", {
    ...cookieOptions,
    path: LEGACY_DIARY_SESSION_COOKIE_PATH,
  });
  cookieStore.set(DIARY_IDENTITY_COOKIE, "", {
    ...cookieOptions,
    path: DIARY_SESSION_COOKIE_PATH,
  });
}
