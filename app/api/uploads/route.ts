import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { verifyAdminRequest } from "../../../lib/content";

export const runtime = "nodejs";

const imageTypes = ["image/jpeg", "image/png", "image/webp"];

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as HandleUploadBody;
    const result = await handleUpload({
      request,
      body,
      onBeforeGenerateToken: async (pathname, clientPayload) => {
        const match = /^(portfolio|reviews|quotes)\/[a-f0-9-]+\.(jpg|png|webp|pdf)$/.exec(pathname);
        if (!match) throw new Error("잘못된 업로드 경로입니다.");
        const folder = match[1];
        if (folder !== "quotes") {
          // 포트폴리오·후기 이미지는 관리자만 올릴 수 있습니다.
          const { pin } = JSON.parse(clientPayload || "{}");
          await verifyAdminRequest(new Request(request.url, { headers: { "x-admin-pin": typeof pin === "string" ? pin : "" } }));
          if (match[2] === "pdf") throw new Error("이미지 파일만 올릴 수 있습니다.");
        }
        return {
          allowedContentTypes: folder === "quotes" ? [...imageTypes, "application/pdf"] : imageTypes,
          maximumSizeInBytes: 10 * 1024 * 1024,
          addRandomSuffix: true,
        };
      },
      onUploadCompleted: async () => {},
    });
    return Response.json(result);
  } catch {
    return Response.json({ error: "업로드 권한과 파일을 확인해 주세요." }, { status: 400 });
  }
}
