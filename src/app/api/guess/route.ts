import { NextRequest, NextResponse } from "next/server";
import { normalizeLocale, translator } from "@/lib/i18n";

const OPENROUTER_API_URL = "https://openrouter.ai/api/v1/chat/completions";
const DEFAULT_MODEL = "google/gemini-2.5-flash";

const PROMPT = `你是一个"你画我猜"游戏中的猜测者。看这幅手绘画，猜猜画的是什么。

规则：
1. 用中文回答
2. 只回答你猜测的物体/事物名称，不要多余的解释
3. 给出你最有信心的1个猜测
4. 如果画面内容太少或无法辨认，回答"我还看不出来，再画一点吧！"
5. 如果画面里出现手写文字、拼音、英文单词、数字或明显写出来的答案，不要识别这些文字，也不要根据文字猜测，回答"不能写字作弊哦，请画出来！"
6. 回答格式：直接说出猜测的名称，比如"猫"、"太阳"、"房子"

请猜测这幅画画的是什么：`;

const ENGLISH_PROMPT = `Guess what this hand-drawn picture depicts.
Respond in English with only your single best guess, such as "cat" or "house".
If there is too little to tell, say "I can't tell yet. Draw a little more!"
Never guess from handwritten letters, words, or numbers. If the answer is written out, say "Draw it instead of writing the answer!"
`;

function getGuessText(content: unknown) {
  if (typeof content === "string") {
    return content.trim();
  }

  if (Array.isArray(content)) {
    return content
      .map((part) => {
        if (
          part &&
          typeof part === "object" &&
          "text" in part &&
          typeof part.text === "string"
        ) {
          return part.text;
        }

        return "";
      })
      .join("")
      .trim();
  }

  return "";
}

export async function POST(request: NextRequest) {
  try {
    const { image, locale: preferredLocale } = await request.json();
    const locale = normalizeLocale(preferredLocale);
    const t = translator(locale);

    if (!image) {
      return NextResponse.json(
        { error: "No image data provided" },
        { status: 400 }
      );
    }

    const apiKey = process.env.OPENROUTER_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "OpenRouter API key not configured" },
        { status: 500 }
      );
    }

    const headers: Record<string, string> = {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "X-Title": "AI You Draw I Guess",
    };

    if (process.env.OPENROUTER_SITE_URL) {
      headers["HTTP-Referer"] = process.env.OPENROUTER_SITE_URL;
    }

    const response = await fetch(OPENROUTER_API_URL, {
      method: "POST",
      headers,
      body: JSON.stringify({
        model: process.env.OPENROUTER_MODEL ?? DEFAULT_MODEL,
        messages: [
          {
            role: "user",
            content: [
              {
                type: "text",
                text: locale === "en" ? ENGLISH_PROMPT : PROMPT,
              },
              {
                type: "image_url",
                image_url: {
                  url: image,
                },
              },
            ],
          },
        ],
        temperature: 0.4,
        top_p: 1,
        max_tokens: 256,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("OpenRouter API error:", response.status, errorText);

      let errorMessage = "AI 服务出错了";
      if (response.status === 429) {
        errorMessage = "API 请求太频繁，请等几秒再试";
      } else if (response.status === 401) {
        errorMessage = "OpenRouter API Key 无效，请检查配置";
      } else if (response.status === 403) {
        errorMessage = "API Key 无权限，请检查配置";
      }

      return NextResponse.json(
        { error: t(errorMessage) },
        { status: response.status }
      );
    }

    const data = await response.json();
    const guess = getGuessText(data?.choices?.[0]?.message?.content);

    return NextResponse.json({ guess: guess || t("我猜不出来...") });
  } catch (error) {
    console.error("Guess API error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
