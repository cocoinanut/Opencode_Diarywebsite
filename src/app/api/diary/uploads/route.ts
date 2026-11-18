import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";
import sharp from "sharp";
import { createAttachment } from "@/features/diary/repository";
import { isDiaryAuthenticated } from "@/lib/diary-auth";

export const runtime = "nodejs";

const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
const MAX_IMAGE_EDGE = 2200;
const IMAGE_TYPES: Record<string, string> = {
  "image/gif": "gif",
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

function getSafeAltText(filename: string) {
  const withoutExtension = filename.replace(/\.[^.]+$/, "");
  return withoutExtension.replace(/[^\u4e00-\u9fa5a-zA-Z0-9_-]+/g, "-").slice(0, 60) || "image";
}

async function prepareImage(bytes: Buffer, mimeType: string) {
  if (mimeType === "image/gif") {
    const metadata = await sharp(bytes, { animated: true }).metadata();
    return {
      bytes,
      extension: "gif",
      mimeType,
      width: metadata.width ?? null,
      height: metadata.height ?? null,
    };
  }

  const result = await sharp(bytes)
    .rotate()
    .resize({
      width: MAX_IMAGE_EDGE,
      height: MAX_IMAGE_EDGE,
      fit: "inside",
      withoutEnlargement: true,
    })
    .webp({ quality: 82 })
    .toBuffer({ resolveWithObject: true });

  return {
    bytes: result.data,
    extension: "webp",
    mimeType: "image/webp",
    width: result.info.width,
    height: result.info.height,
  };
}

export async function POST(request: NextRequest) {
  if (!(await isDiaryAuthenticated())) {
    return NextResponse.json({ error: "未登录。" }, { status: 401 });
  }

  const formData = await request.formData();
  const file = formData.get("file");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "没有收到图片。" }, { status: 400 });
  }

  if (!IMAGE_TYPES[file.type]) {
    return NextResponse.json(
      { error: "只支持 PNG、JPG、WEBP 或 GIF。" },
      { status: 400 }
    );
  }

  if (file.size > MAX_IMAGE_BYTES) {
    return NextResponse.json(
      { error: "图片不能超过 8MB。" },
      { status: 400 }
    );
  }

  const now = new Date();
  const year = String(now.getFullYear());
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const originalBytes = Buffer.from(await file.arrayBuffer());
  const image = await prepareImage(originalBytes, file.type);
  const filename = `${randomUUID()}.${image.extension}`;
  const relativeDirectory = path.join("uploads", "diary", year, month);
  const publicDirectory = path.join(process.cwd(), "public", relativeDirectory);
  const publicPath = `/${relativeDirectory.split(path.sep).join("/")}/${filename}`;

  await mkdir(publicDirectory, { recursive: true });
  await writeFile(path.join(publicDirectory, filename), image.bytes);

  const alt = getSafeAltText(file.name);
  const markdown = `![${alt}](${publicPath})`;
  createAttachment({
    url: publicPath,
    type: image.mimeType,
    caption: alt,
    originalName: file.name,
    storagePath: path.join(relativeDirectory, filename),
    sizeBytes: image.bytes.byteLength,
    width: image.width,
    height: image.height,
  });

  return NextResponse.json({
    markdown,
    url: publicPath,
    width: image.width,
    height: image.height,
    sizeBytes: image.bytes.byteLength,
  });
}
