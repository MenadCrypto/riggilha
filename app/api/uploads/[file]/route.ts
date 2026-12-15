import { currentAffiliate, currentSeller } from "@/lib/auth";
import { readUpload } from "@/lib/verify";

/**
 * Serve verification photos. Only a signed-in seller or admin can read them:
 * the document and face photos are private.
 */
export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const seller = await currentSeller();
  const affiliate = seller ? null : await currentAffiliate();
  if (!seller && !affiliate) return new Response("غير مسموح", { status: 401 });

  const { file } = await params;
  const photo = await readUpload(file);
  if (!photo) return new Response("غير موجود", { status: 404 });

  return new Response(photo.body as BodyInit, {
    headers: {
      "content-type": photo.type,
      "cache-control": "private, max-age=60",
    },
  });
}
