import { listOfficeAttempts } from "../../../../lib/content";
import { corsHeaders, verifyOfficeKey } from "../../../../lib/office-sync";

export const dynamic = "force-dynamic";

export function OPTIONS(request: Request) {
  return new Response(null, { status: 204, headers: corsHeaders(request) });
}

// 연동 점검용: 최근 LIVEN OFFICE 요청 기록 (연동 키 필요)
export async function GET(request: Request) {
  const headers = corsHeaders(request);
  try {
    verifyOfficeKey(request);
    return Response.json({ attempts: await listOfficeAttempts() }, { headers });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "요청을 처리하지 못했습니다." }, { status: 401, headers });
  }
}
