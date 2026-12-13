import { NextResponse } from "next/server";
import { one } from "@/lib/db/core";

export const dynamic = "force-dynamic";

export function GET() {
  try {
    one("SELECT 1");
    return NextResponse.json({ status: "ok", database: "sqlite" }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ status: "error", database: "sqlite" }, { status: 503 });
  }
}
