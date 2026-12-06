import { listUnsyncedQuoteRequests } from "../../../../lib/content";
import { corsHeaders, toOfficeIntake, verifyOfficeKey } from "../../../../lib/office-sync";

export const dynamic = "force-dynamic";

export function OPTIONS(request: Request) {
  return new Response(null, { status: 204, headers: corsHeaders(request) });
}

// LIVEN OFFICE가 아직 가져가지 않은 홈페이지 견적 요청을 상담 형식으로 돌려줍니다.
export async function GET(request: Request) {
  const headers = corsHeaders(request);
  try {
    verifyOfficeKey(request);
    const quotes = await listUnsyncedQuoteRequests();
    return Response.json({ intakes: quotes.map(toOfficeIntake) }, { headers });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "요청을 처리하지 못했습니다." }, { status: 401, headers });
  }
}
