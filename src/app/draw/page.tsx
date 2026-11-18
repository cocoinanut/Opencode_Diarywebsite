"use client";

import { useI18n } from "@/components/LocaleProvider";
import { useState, useCallback, useRef, useEffect } from "react";
import DrawingCanvas from "@/features/draw/components/DrawingCanvas";
import { getRandomWords, type Difficulty } from "@/features/draw/words";

type EntryPhase =
  | "username"
  | "menu"
  | "leaderboard"
  | "picking"
  | "drawing"
  | "result";

interface GuessResult {
  guess: string;
  isCorrect: boolean;
}

interface LeaderboardEntry {
  username: string;
  score: number;
  createdAt: string;
}

interface LeaderboardData {
  easy: LeaderboardEntry[];
  medium: LeaderboardEntry[];
  hard: LeaderboardEntry[];
}

const TOTAL_ROUNDS = 5;
const USERNAME_KEY = "opencode-username";
const EMPTY_LEADERBOARD: LeaderboardData = {
  easy: [],
  medium: [],
  hard: [],
};
const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  easy: "简单榜",
  medium: "中等榜",
  hard: "困难榜",
};
const DIFFICULTY_BUTTON_LABELS: Record<Difficulty, string> = {
  easy: "🌱 简单",
  medium: "🌿 中等",
  hard: "🌶 困难",
};

function isCurrentUserEntry(entryUsername: string, currentUsername: string) {
  return entryUsername.trim() !== "" && entryUsername === currentUsername.trim();
}

export default function Home() {
  const { t, locale } = useI18n();
  const [phase, setPhase] = useState<EntryPhase>("username");
  const [difficulty, setDifficulty] = useState<Difficulty>("easy");
  const [gameLocale, setGameLocale] = useState(locale);
  const [targetWord, setTargetWord] = useState("");
  const [wordChoices, setWordChoices] = useState<string[]>([]);
  const [score, setScore] = useState(0);
  const [round, setRound] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60);
  const [isGuessing, setIsGuessing] = useState(false);
  const [guessResult, setGuessResult] = useState<GuessResult | null>(null);
  const [guessHistory, setGuessHistory] = useState<string[]>([]);
  const [lastScore, setLastScore] = useState(0);
  const [username, setUsername] = useState("");
  const [leaderboard, setLeaderboard] =
    useState<LeaderboardData>(EMPTY_LEADERBOARD);
  const [leaderboardError, setLeaderboardError] = useState("");
  const [isLeaderboardLoading, setIsLeaderboardLoading] = useState(true);
  const [isSavingScore, setIsSavingScore] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const loadLeaderboard = useCallback(async () => {
    setIsLeaderboardLoading(true);
    setLeaderboardError("");

    try {
      const response = await fetch("/api/leaderboard", {
        cache: "no-store",
      });
      const data = await response.json();

      if (!response.ok) {
        setLeaderboardError(data.error || "排行榜加载失败");
        return;
      }

      setLeaderboard(data.leaderboard ?? EMPTY_LEADERBOARD);
    } catch {
      setLeaderboardError("网络错误，排行榜暂时加载失败");
    } finally {
      setIsLeaderboardLoading(false);
    }
  }, []);

  const saveScoreToLeaderboard = useCallback(
    async (finalScore: number, finalDifficulty: Difficulty) => {
      const cleanUsername = username.trim();
      if (!cleanUsername) {
        return;
      }

      setIsSavingScore(true);

      try {
        const response = await fetch("/api/leaderboard", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            username: cleanUsername,
            difficulty: finalDifficulty,
            score: finalScore,
          }),
        });
        const data = await response.json();

        if (!response.ok) {
          setLeaderboardError(data.error || "排行榜保存失败");
          return;
        }

        setLeaderboard(data.leaderboard ?? EMPTY_LEADERBOARD);
      } catch {
        setLeaderboardError("网络错误，排行榜保存失败");
      } finally {
        setIsSavingScore(false);
      }
    },
    [username]
  );

  useEffect(() => {
    const storedUsername = window.localStorage.getItem(USERNAME_KEY);
    if (storedUsername) {
      setUsername(storedUsername);
      setPhase("menu");
    } else {
      setPhase("username");
    }

    void loadLeaderboard();
  }, [loadLeaderboard]);

  useEffect(() => {
    const cleanUsername = username.trim();
    if (cleanUsername) {
      window.localStorage.setItem(USERNAME_KEY, cleanUsername);
    } else {
      window.localStorage.removeItem(USERNAME_KEY);
    }
  }, [username]);

  useEffect(() => {
    if (phase !== "drawing") return;
    clearTimer();

    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearTimer();
          setGuessResult({ guess: "⏰ 时间到！", isCorrect: false });
          setPhase("result");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return clearTimer;
  }, [phase, clearTimer]);

  const startGame = useCallback((diff: Difficulty) => {
    if (!username.trim()) return;

    setDifficulty(diff);
    setGameLocale(locale);
    setScore(0);
    setRound(1);
    setGuessHistory([]);
    setTargetWord("");
    setLastScore(0);
    setWordChoices(getRandomWords(diff, 3, locale));
    setPhase("picking");
  }, [username, locale]);

  const confirmUsername = useCallback(() => {
    if (!username.trim()) return;
    setPhase("menu");
  }, [username]);

  const pickWord = useCallback((word: string) => {
    setTargetWord(word);
    setTimeLeft(60);
    setGuessResult(null);
    setPhase("drawing");
  }, []);

  const handleCanvasChange = useCallback((canvas: HTMLCanvasElement) => {
    canvasRef.current = canvas;
  }, []);

  const submitGuess = useCallback(async () => {
    if (!canvasRef.current || isGuessing) return;

    setIsGuessing(true);
    try {
      const imageData = canvasRef.current.toDataURL("image/png");

      const response = await fetch("/api/guess", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: imageData, locale: gameLocale }),
      });

      const data = await response.json();

      if (!response.ok) {
        setGuessResult({
          guess: data.error || "请求失败",
          isCorrect: false,
        });
        return;
      }

      const guess: string = data.guess || "我猜不出来...";
      setGuessHistory((prev) => [...prev, guess]);

      const normalize = (s: string) =>
        s.replace(/[^\u4e00-\u9fa5a-zA-Z0-9]/g, "").toLowerCase();
      const normalizedGuess = normalize(guess);
      const normalizedTarget = normalize(targetWord);
      const isCorrect = normalizedGuess !== "" && normalizedTarget !== "" &&
        (normalizedGuess.includes(normalizedTarget) ||
          normalizedTarget.includes(normalizedGuess));

      if (isCorrect) {
        const timeBonus = Math.floor(timeLeft / 10);
        const points = 10 + timeBonus;
        setScore((prev) => prev + points);
        clearTimer();
      }

      setGuessResult({ guess, isCorrect });

      if (isCorrect) {
        setPhase("result");
      }
    } catch {
      setGuessResult({ guess: "网络错误，请重试", isCorrect: false });
    } finally {
      setIsGuessing(false);
    }
  }, [isGuessing, targetWord, timeLeft, clearTimer, gameLocale]);

  const nextRound = useCallback(() => {
    if (round >= TOTAL_ROUNDS) {
      void saveScoreToLeaderboard(score, difficulty);
      setLastScore(score);
      setPhase("menu");
      return;
    }
    setRound((prev) => prev + 1);
    setGuessHistory([]);
    setGuessResult(null);
    setWordChoices(getRandomWords(difficulty, 3, gameLocale));
    setPhase("picking");
  }, [round, difficulty, score, saveScoreToLeaderboard, gameLocale]);

  const skipRound = useCallback(() => {
    clearTimer();
    setGuessResult({ guess: "你跳过了这轮", isCorrect: false });
    setPhase("result");
  }, [clearTimer]);

  if (phase === "username") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-violet-100 via-pink-50 to-amber-100 flex items-center justify-center p-4">
        <div className="w-full max-w-lg rounded-[2rem] bg-white/80 p-8 text-center shadow-lg backdrop-blur">
          <div className="mb-4 text-7xl">🖍️</div>
          <p className="text-sm font-medium uppercase tracking-[0.28em] text-violet-500">
            Welcome
          </p>
          <h1 className="mt-3 text-4xl font-bold text-gray-800">
            {t("先输入你的用户名")}
          </h1>
          <p className="mt-3 text-gray-500">
            {t("用户名会用于显示排行榜、记录每个难度模式下的历史得分")}
          </p>

          <div className="mt-8 text-left">
            <label
              htmlFor="username"
              className="mb-2 block text-sm font-medium text-gray-500"
            >
              {t("用户名")}
            </label>
            <input
              id="username"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  confirmUsername();
                }
              }}
              maxLength={20}
              placeholder={t("例如：Harvey")}
              className="w-full rounded-2xl border border-violet-100 bg-white px-4 py-4 text-lg text-gray-800 outline-none transition focus:border-violet-400 focus:ring-4 focus:ring-violet-100"
            />
            <p className="mt-2 text-sm text-gray-400">
              {t("最多 20 个字符，留空时无法继续")}
            </p>
          </div>

          {leaderboardError && (
            <div className="mt-6 rounded-2xl bg-amber-50 px-4 py-3 text-sm text-amber-700">
              {t(leaderboardError)}
            </div>
          )}

          <button
            onClick={confirmUsername}
            disabled={!username.trim()}
            className="mt-8 w-full rounded-2xl bg-gradient-to-r from-violet-600 to-pink-500 px-6 py-4 text-lg font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-50"
          >
            {t("进入模式选择")}
          </button>
        </div>
      </div>
    );
  }

  if (phase === "menu") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-violet-100 via-pink-50 to-amber-100 flex items-center justify-center p-4">
        <div className="text-center max-w-lg w-full">
          <div className="text-8xl mb-4 animate-bounce">🎨</div>
          <h1 className="text-5xl font-bold bg-gradient-to-r from-violet-600 via-pink-500 to-amber-500 bg-clip-text text-transparent mb-3">
            {t("AI 你画我猜")}
          </h1>
          <p className="text-gray-500 text-lg mb-10">
            {t("你来画，AI 来猜！看看 AI 能不能猜中你画的东西")}
          </p>

          <div className="mb-6 rounded-2xl bg-white/85 p-5 text-left shadow-sm backdrop-blur">
            <p className="text-sm font-medium text-gray-500">{t("当前玩家")}</p>
            <div className="mt-3 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate text-2xl font-bold text-gray-800">
                  {username}
                </p>
                <p className="mt-1 text-sm text-gray-400">
                  {t("排行榜会用这个用户名记录成绩")}
                </p>
              </div>
              <button
                onClick={() => setPhase("username")}
                className="shrink-0 rounded-xl border border-violet-200 bg-violet-50 px-4 py-2 text-sm font-semibold text-violet-700 transition hover:bg-violet-100"
              >
                {t("切换用户名")}
              </button>
            </div>
          </div>

          {lastScore > 0 && (
            <div className="mb-8 p-4 bg-white/80 backdrop-blur rounded-2xl shadow-sm">
              <p className="text-gray-600">
                {t("上一局得分：")}
                <span className="text-2xl font-bold text-violet-600 ml-2">
                  {lastScore}
                </span>
              </p>
            </div>
          )}

          {leaderboardError && (
            <div className="mb-6 rounded-2xl bg-amber-50 px-4 py-3 text-sm text-amber-700">
              {t(leaderboardError)}
            </div>
          )}

          {isSavingScore && (
            <div className="mb-6 rounded-2xl bg-violet-50 px-4 py-3 text-sm text-violet-700">
              {t("正在保存本局得分到排行榜...")}
            </div>
          )}

          <div className="space-y-3">
            <p className="text-sm text-gray-400 font-medium uppercase tracking-wide">
              {t("选择模式")}
            </p>
            {(["easy", "medium", "hard"] as const).map((diff) => (
              <button
                key={diff}
                onClick={() => startGame(diff)}
                disabled={!username.trim()}
                className={`w-full py-4 px-6 rounded-2xl text-lg font-semibold transition-all duration-200 shadow-sm hover:shadow-md hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50 ${
                  diff === "easy"
                    ? "bg-emerald-500 text-white hover:bg-emerald-600"
                    : diff === "medium"
                    ? "bg-amber-500 text-white hover:bg-amber-600"
                    : "bg-red-500 text-white hover:bg-red-600"
                }`}
              >
                {t(DIFFICULTY_BUTTON_LABELS[diff])}
              </button>
            ))}
            <button
              onClick={() => {
                setPhase("leaderboard");
                void loadLeaderboard();
              }}
              className="w-full py-4 px-6 rounded-2xl text-lg font-semibold bg-white text-violet-700 border border-violet-200 transition-all duration-200 shadow-sm hover:shadow-md hover:-translate-y-0.5 hover:bg-violet-50"
            >
              {t("🏆 查看排行榜")}
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (phase === "leaderboard") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-violet-100 via-pink-50 to-amber-100 p-4">
        <div className="mx-auto max-w-6xl">
          <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-sm font-medium uppercase tracking-wide text-violet-500">
                Hall of Fame
              </p>
              <h2 className="mt-2 text-4xl font-bold text-gray-800">
                {t("历史排行榜")}
              </h2>
              <p className="mt-2 text-gray-500">
                {t("每个难度单独记录历史前十得分，用户名来自首页输入")}
              </p>
            </div>
            <button
              onClick={() => setPhase("menu")}
              className="rounded-2xl bg-white px-5 py-3 text-base font-semibold text-violet-700 shadow-sm transition hover:-translate-y-0.5 hover:bg-violet-50"
            >
              {t("← 返回首页")}
            </button>
          </div>

          {leaderboardError && (
            <div className="mb-6 rounded-2xl bg-amber-50 px-4 py-3 text-sm text-amber-700">
              {t(leaderboardError)}
            </div>
          )}

          {isLeaderboardLoading ? (
            <div className="rounded-3xl bg-white/75 p-10 text-center text-lg text-gray-500 shadow-sm backdrop-blur">
              {t("正在加载排行榜...")}
            </div>
          ) : (
            <div className="grid gap-5 lg:grid-cols-3">
              {(["easy", "medium", "hard"] as const).map((diff) => (
                <section
                  key={diff}
                  className="rounded-3xl bg-white/85 p-5 shadow-sm backdrop-blur"
                >
                  <div className="mb-4 flex items-center justify-between">
                    <h3 className="text-2xl font-bold text-gray-800">
                      {t(DIFFICULTY_LABELS[diff])}
                    </h3>
                    <span className="rounded-full bg-violet-50 px-3 py-1 text-sm font-medium text-violet-700">
                      Top 10
                    </span>
                  </div>

                  {leaderboard[diff].length === 0 ? (
                    <div className="rounded-2xl bg-gray-50 px-4 py-8 text-center text-gray-400">
                      {t("还没有人上榜，快去拿第一名吧")}
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {leaderboard[diff].map((entry, index) => {
                        const isCurrentUser = isCurrentUserEntry(
                          entry.username,
                          username
                        );

                        return (
                          <div
                            key={`${diff}-${entry.username}-${entry.createdAt}-${index}`}
                            className={`flex items-center justify-between rounded-2xl border px-4 py-3 transition ${
                              isCurrentUser
                                ? "border-violet-300 bg-violet-50 shadow-sm ring-2 ring-violet-200"
                                : "border-gray-100 bg-white"
                            }`}
                          >
                            <div className="min-w-0">
                              <div className="flex items-center gap-3">
                                <span
                                  className={`flex h-9 w-9 items-center justify-center rounded-full font-bold ${
                                    isCurrentUser
                                      ? "bg-violet-600 text-white"
                                      : "bg-violet-100 text-violet-700"
                                  }`}
                                >
                                  {index + 1}
                                </span>
                                <div className="min-w-0">
                                  <div className="flex items-center gap-2">
                                    <p className="truncate text-base font-semibold text-gray-800">
                                      {entry.username}
                                    </p>
                                    {isCurrentUser && (
                                      <span className="rounded-full bg-violet-600 px-2 py-0.5 text-xs font-semibold text-white">
                                        {t("你")}
                                      </span>
                                    )}
                                  </div>
                                  <p className="text-xs text-gray-400">
                                    {new Date(entry.createdAt).toLocaleString(
                                      locale,
                                      {
                                        month: "numeric",
                                        day: "numeric",
                                        hour: "2-digit",
                                        minute: "2-digit",
                                      }
                                    )}
                                  </p>
                                </div>
                              </div>
                            </div>
                            <div className="ml-3 text-right">
                              <p
                                className={`text-2xl font-bold ${
                                  isCurrentUser
                                    ? "text-violet-800"
                                    : "text-violet-700"
                                }`}
                              >
                                {entry.score}
                              </p>
                              <p className="text-xs text-gray-400">{t("分")}</p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </section>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  if (phase === "picking") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-violet-100 via-pink-50 to-amber-100 flex items-center justify-center p-4">
        <div className="text-center max-w-lg">
          <div className="mb-2 text-sm text-gray-400">
            {locale === "en" ? `Round ${round}/${TOTAL_ROUNDS}` : `第 ${round}/${TOTAL_ROUNDS} 轮`}
          </div>
          <h2 className="text-3xl font-bold text-gray-800 mb-2">
            {t("选一个词来画")}
          </h2>
          <p className="text-gray-500 mb-8">{t("选择你想要画的词语")}</p>
          <div className="space-y-3">
            {wordChoices.map((word) => (
              <button
                key={word}
                onClick={() => pickWord(word)}
                className="w-full py-4 px-6 rounded-2xl text-xl font-semibold bg-white text-gray-800 hover:bg-violet-50 hover:text-violet-700 transition-all duration-200 shadow-sm hover:shadow-md hover:-translate-y-0.5 border border-gray-100"
              >
                {word}
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (phase === "result") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-violet-100 via-pink-50 to-amber-100 flex items-center justify-center p-4">
        <div className="text-center max-w-lg">
          <div
            className={`text-8xl mb-4 ${
              guessResult?.isCorrect ? "animate-bounce" : ""
            }`}
          >
            {guessResult?.isCorrect ? "🎉" : "😅"}
          </div>
          <h2 className="text-3xl font-bold text-gray-800 mb-2">
            {guessResult?.isCorrect ? t("猜对了！") : t("没猜对")}
          </h2>
          <p className="text-gray-500 mb-2">
            {t("目标词语：")}
            <span className="font-bold text-violet-600 text-xl">
              {targetWord}
            </span>
          </p>
          <p className="text-gray-500 mb-6">
            {t("AI 的猜测：")}
            <span className="font-bold text-pink-600 text-xl">
              {guessResult && t(guessResult.guess)}
            </span>
          </p>

          <div className="mb-8 p-4 bg-white/80 backdrop-blur rounded-2xl">
            <p className="text-gray-600">
              {t("当前得分：")}
              <span className="text-3xl font-bold text-violet-600 ml-2">
                {score}
              </span>
            </p>
          </div>

          <button
            onClick={nextRound}
            className="w-full py-4 px-6 rounded-2xl text-lg font-semibold bg-violet-600 text-white hover:bg-violet-700 transition-all shadow-sm hover:shadow-md"
          >
            {round >= TOTAL_ROUNDS ? t("🏠 返回主页") : t("👉 下一轮")}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-100 via-pink-50 to-amber-100 flex flex-col items-center p-4">
      <div className="w-full max-w-3xl">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-400">
              {locale === "en" ? `Round ${round}/${TOTAL_ROUNDS}` : `第 ${round}/${TOTAL_ROUNDS} 轮`}
            </span>
            <span className="text-sm font-medium text-violet-600">
              {locale === "en" ? "Score:" : "得分:"} {score}
            </span>
          </div>

          <div className="flex items-center gap-2 bg-white rounded-full px-4 py-2 shadow-sm">
            <span className="text-2xl">🎯</span>
            <span className="font-bold text-lg text-gray-800">
              {targetWord}
            </span>
          </div>

          <div
            className={`flex items-center gap-1 rounded-full px-4 py-2 font-mono text-lg font-bold ${
              timeLeft <= 10
                ? "bg-red-100 text-red-600 animate-pulse"
                : "bg-white text-gray-700 shadow-sm"
            }`}
          >
            ⏱ {timeLeft}s
          </div>
        </div>

        <DrawingCanvas onCanvasChange={handleCanvasChange} />

        <div className="mt-4 flex flex-col items-center gap-3">
          <button
            onClick={submitGuess}
            disabled={isGuessing}
            className={`w-full max-w-[600px] py-4 rounded-2xl text-lg font-semibold transition-all shadow-sm hover:shadow-md ${
              isGuessing
                ? "bg-gray-300 text-gray-500 cursor-wait"
                : "bg-gradient-to-r from-violet-600 to-pink-500 text-white hover:-translate-y-0.5"
            }`}
          >
            {isGuessing ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                {t("AI 正在思考...")}
              </span>
            ) : (
              t("🤖 让 AI 猜一猜")
            )}
          </button>

          <button
            onClick={skipRound}
            className="text-sm text-gray-400 hover:text-gray-600 transition-colors"
          >
            {t("跳过这轮 →")}
          </button>
        </div>

        {guessHistory.length > 0 && (
          <div className="mt-4 w-full max-w-[600px] mx-auto">
            <div className="bg-white/80 backdrop-blur rounded-2xl p-4 shadow-sm">
              <p className="text-sm text-gray-400 mb-2">{t("AI 的猜测记录：")}</p>
              <div className="flex flex-wrap gap-2">
                {guessHistory.map((guess, i) => (
                  <span
                    key={i}
                    className="px-3 py-1 bg-gray-100 rounded-full text-sm text-gray-700"
                  >
                    {guess}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        {guessResult && !guessResult.isCorrect && phase === "drawing" && (
          <div className="mt-3 w-full max-w-[600px] mx-auto text-center">
            <div className="inline-flex items-center gap-2 bg-amber-50 text-amber-700 px-4 py-2 rounded-full text-sm">
              <span>🤔</span>
              <span>
                {locale === "en"
                  ? `AI's guess: "${t(guessResult.guess)}". Keep drawing and try again!`
                  : `AI 猜的是「${guessResult.guess}」— 继续画，再让 AI 猜！`}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
