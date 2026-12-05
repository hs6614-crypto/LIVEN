import {
  createQuoteRequest,
  deleteQuoteRequest,
  listQuoteRequests,
  updateQuoteStatus,
  verifyAdminRequest,
} from "../../../lib/content";

export const dynamic = "force-dynamic";

// 고객이 견적 요청을 보냅니다. (로그인 없이)
export async function POST(request: Request) {
  try {
    const result = await createQuoteRequest(await request.json());
    return Response.json(result, { status: 201 });
  } catch (error) {
    return Response.json({ error: errorMessage(error) }, { status: 400 });
  }
}

// 아래는 관리자 전용입니다.
export async function GET(request: Request) {
  try {
    await verifyAdminRequest(request);
    return Response.json({ quotes: await listQuoteRequests() });
  } catch (error) {
    return Response.json({ error: errorMessage(error) }, { status: 401 });
  }
}

export async function PATCH(request: Request) {
  try {
    await verifyAdminRequest(request);
    await updateQuoteStatus(await request.json());
    return Response.json({ ok: true });
  } catch (error) {
    return Response.json({ error: errorMessage(error) }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  try {
    await verifyAdminRequest(request);
    const { id } = (await request.json()) as { id?: string };
    await deleteQuoteRequest(id);
    return Response.json({ ok: true });
  } catch (error) {
    return Response.json({ error: errorMessage(error) }, { status: 400 });
  }
}

function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : "요청을 처리하지 못했습니다.";
}
