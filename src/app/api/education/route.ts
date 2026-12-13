import { NextResponse } from "next/server";
import { getPublishedArticles } from "@/lib/content/catalog";

export async function GET() {
  try {
    return NextResponse.json({ articles: await getPublishedArticles() }, {
      headers: { "Cache-Control": "public, max-age=0, must-revalidate" },
    });
  } catch {
    return NextResponse.json({ error: "Materi edukasi gagal dimuat." }, { status: 503 });
  }
}
