import { one } from "@/lib/db/core";
import { getServerAuthContext } from "@/lib/auth/session";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!await getServerAuthContext()) return new Response(null, { status: 401 });
  const { id } = await params;
  const image = one<{ content_type: string; bytes: Uint8Array }>(
    "SELECT content_type, bytes FROM illustrations WHERE id=?", id
  );
  if (!image) return new Response(null, { status: 404 });
  return new Response(new Uint8Array(image.bytes), {
    headers: { "Content-Type": image.content_type, "X-Content-Type-Options": "nosniff", "Cache-Control": "private" },
  });
}
