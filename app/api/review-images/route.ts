import { createReviewImages, deleteReviewImage, listReviewImages, verifyAdminRequest } from "../../../lib/content";

export const dynamic = "force-dynamic";

export async function GET() {
  return Response.json({ images: await listReviewImages() });
}

export async function POST(request: Request) {
  try {
    await verifyAdminRequest(request);
    await createReviewImages(await request.json());
    return Response.json({ ok: true }, { status: 201 });
  } catch (error) {
    return Response.json({ error: errorMessage(error) }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  try {
    await verifyAdminRequest(request);
    const { id } = (await request.json()) as { id?: string };
    await deleteReviewImage(id);
    return Response.json({ ok: true });
  } catch (error) {
    return Response.json({ error: errorMessage(error) }, { status: 400 });
  }
}

function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : "요청을 처리하지 못했습니다.";
}
