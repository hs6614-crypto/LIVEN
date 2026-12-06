import { listUnsyncedQuoteRequests, recordOfficeAttempt } from "../../../../lib/content";
import { corsHeaders, toOfficeIntake, verifyOfficeKey } from "../../../../lib/office-sync";

export const dynamic = "force-dynamic";

export function OPTIONS(request: Request) {
  return new Response(null, { status: 204, headers: corsHeaders(request) });
}

// LIVEN OFFICE가 아직 가져가지 않은 홈페이지 견적 요청을 상담 형식으로 돌려줍니다.
export async function GET(request: Request) {
  const headers = corsHeaders(request);
  const agent = request.headers.get("user-agent") ?? "";
  const keyLength = (request.headers.get("x-office-key") ?? "").trim().length;
  try {
    verifyOfficeKey(request);
    const quotes = await listUnsyncedQuoteRequests();
    await recordOfficeAttempt({ ok: true, reason: `견적 ${quotes.length}건 전달`, agent, keyLength });
    return Response.json({ intakes: quotes.map(toOfficeIntake) }, { headers });
  } catch (error) {
    const reason = error instanceof Error ? error.message : "요청을 처리하지 못했습니다.";
    await recordOfficeAttempt({ ok: false, reason, agent, keyLength });
    return Response.json({ error: reason }, { status: 401, headers });
  }
}
