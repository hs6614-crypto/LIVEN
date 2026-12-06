import { markQuoteSynced } from "../../../../lib/content";
import { corsHeaders, verifyOfficeKey } from "../../../../lib/office-sync";

export const dynamic = "force-dynamic";

export function OPTIONS(request: Request) {
  return new Response(null, { status: 204, headers: corsHeaders(request) });
}

// LIVEN OFFICE에 상담으로 저장한 견적을 "가져감"으로 표시합니다. 같은 견적이 두 번 들어가지 않게 합니다.
export async function POST(request: Request) {
  const headers = corsHeaders(request);
  try {
    verifyOfficeKey(request);
    const { homepageId, officeId } = (await request.json()) as { homepageId?: string; officeId?: string };
    await markQuoteSynced(homepageId, officeId);
    return Response.json({ ok: true }, { headers });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "요청을 처리하지 못했습니다." }, { status: 400, headers });
  }
}
