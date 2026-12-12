import fs from "node:fs";
import { currentAffiliate, currentSeller } from "@/lib/auth";
import { contentType, uploadPath } from "@/lib/verify";

/**
 * Serve verification photos. Only a signed-in seller or admin can read them:
 * the document and face photos are private.
 */
export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const seller = await currentSeller();
  const affiliate = seller ? null : await currentAffiliate();
  if (!seller && !affiliate) return new Response("غير مسموح", { status: 401 });

  const { file } = await params;
  const full = uploadPath(file);
  if (!full) return new Response("غير موجود", { status: 404 });

  const body = fs.readFileSync(full);
  return new Response(new Uint8Array(body), {
    headers: {
      "content-type": contentType(file),
      "cache-control": "private, max-age=60",
    },
  });
}
