"use client";
import { upload } from "@vercel/blob/client";

const maxBytes = 10 * 1024 * 1024;
const extensionByType: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "application/pdf": "pdf",
};

async function uploadOne(file: File, folder: "portfolio" | "reviews" | "quotes", pin?: string) {
  const extension = extensionByType[file.type];
  const allowPdf = folder === "quotes";
  if (!extension || (extension === "pdf" && !allowPdf) || file.size > maxBytes) {
    throw new Error(allowPdf ? "사진(JPG, PNG, WebP)이나 PDF 10MB 이하로 선택해 주세요." : "이미지는 JPG, PNG, WebP 10MB 이하로 선택해 주세요.");
  }
  const blob = await upload(`${folder}/${crypto.randomUUID()}.${extension}`, file, {
    access: "public",
    handleUploadUrl: "/api/uploads",
    clientPayload: JSON.stringify({ pin: pin ?? "" }),
    contentType: file.type,
  });
  return blob.url;
}

export async function uploadPortfolioImages(body: FormData, pin: string) {
  for (const key of ["before", "after"]) {
    const file = body.get(key);
    if (!(file instanceof File) || !file.size) continue;
    body.set(key, await uploadOne(file, "portfolio", pin));
  }
}

export async function uploadReviewImages(files: File[], pin: string) {
  const urls: string[] = [];
  for (const file of files) urls.push(await uploadOne(file, "reviews", pin));
  return urls;
}

export async function uploadQuoteFiles(files: File[]) {
  const urls: string[] = [];
  for (const file of files) urls.push(await uploadOne(file, "quotes"));
  return urls;
}
