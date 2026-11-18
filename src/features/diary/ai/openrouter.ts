const OPENROUTER_API_URL = "https://openrouter.ai/api/v1/chat/completions";

export type DiaryAiModelTier = "fast" | "balanced" | "reasoning";

interface GenerateJsonOptions {
  tier?: DiaryAiModelTier;
  schemaName: string;
  schema: Record<string, unknown>;
  messages: Array<{
    role: "system" | "user";
    content: string;
  }>;
}

function getModel(tier: DiaryAiModelTier) {
  if (tier === "reasoning") {
    return process.env.OPENROUTER_AI_REASONING_MODEL ?? "deepseek/deepseek-r1";
  }

  if (tier === "balanced") {
    return process.env.OPENROUTER_AI_BALANCED_MODEL ?? "deepseek/deepseek-v3.2";
  }

  return process.env.OPENROUTER_AI_FAST_MODEL ?? "deepseek/deepseek-v4-flash";
}

function readJsonContent(content: unknown) {
  if (typeof content === "string") {
    return JSON.parse(content);
  }

  if (Array.isArray(content)) {
    const text = content
      .map((part) =>
        part &&
        typeof part === "object" &&
        "text" in part &&
        typeof part.text === "string"
          ? part.text
          : ""
      )
      .join("");
    return JSON.parse(text);
  }

  throw new Error("AI 没有返回可解析的 JSON。");
}

export async function generateStructuredJson<T>({
  tier = "balanced",
  schemaName,
  schema,
  messages,
}: GenerateJsonOptions): Promise<T> {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    throw new Error("还没有配置 OPENROUTER_API_KEY。");
  }

  const headers: Record<string, string> = {
    Authorization: `Bearer ${apiKey}`,
    "Content-Type": "application/json",
    "X-Title": "Cocoinanut Diary AI",
  };

  if (process.env.OPENROUTER_SITE_URL) {
    headers["HTTP-Referer"] = process.env.OPENROUTER_SITE_URL;
  }

  const response = await fetch(OPENROUTER_API_URL, {
    method: "POST",
    headers,
    body: JSON.stringify({
      model: getModel(tier),
      messages,
      temperature: 0.3,
      max_tokens: 1800,
      response_format: {
        type: "json_schema",
        json_schema: {
          name: schemaName,
          strict: true,
          schema,
        },
      },
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`OpenRouter 请求失败：${response.status} ${errorText}`);
  }

  const data = await response.json();
  return readJsonContent(data?.choices?.[0]?.message?.content) as T;
}
