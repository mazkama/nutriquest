import { NextResponse } from "next/server";
import { getServerAuthContext } from "@/lib/auth/session";
import { randomUUID } from "node:crypto";
import { write } from "@/lib/db/core";
import { validateImageUploadFile } from "@/lib/validations/admin";

export async function POST(request: Request) {
  const actor = await getServerAuthContext();
  if (actor?.role !== "admin") {
    return NextResponse.json({ error: "Akses ditolak." }, { status: actor ? 403 : 401 });
  }
  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { error: "Format permintaan unggahan tidak valid." },
      { status: 400 }
    );
  }
  const file = formData.get("file");

  if (!(file instanceof File)) {
    return NextResponse.json(
      { error: "File gambar tidak ditemukan." },
      { status: 400 }
    );
  }

  const buffer = new Uint8Array(await file.arrayBuffer());
  const validation = validateImageUploadFile({
    name: file.name,
    mimeType: file.type,
    sizeBytes: file.size,
    headerBytes: buffer.slice(0, 8),
  });

  if (!validation.valid || !validation.safeExtension) {
    return NextResponse.json(
      { error: validation.error ?? "File gambar tidak valid." },
      { status: 400 }
    );
  }

  const id = randomUUID();
  write("INSERT INTO illustrations VALUES (?, ?, ?)", id, file.type, buffer);
  return NextResponse.json({ ok: true, url: `/api/illustrations/${id}` });
}
