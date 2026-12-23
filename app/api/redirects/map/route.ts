import { NextResponse } from "next/server";
import { getActiveRedirectMap } from "@/lib/redirects-server";

export const dynamic = "force-dynamic";

export async function GET() {
  const rules = await getActiveRedirectMap();
  return NextResponse.json(
    { rules },
    {
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    }
  );
}
