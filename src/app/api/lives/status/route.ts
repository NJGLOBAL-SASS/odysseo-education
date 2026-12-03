import { NextResponse } from "next/server";

import { currentLive } from "@/lib/live/server";
import { brand } from "@/brand";

/** Public (bandeau « Bienvenue depuis le live » de /live) : un live est-il en cours ? Rien d'autre. */
export const dynamic = "force-dynamic";

export async function GET() {
  if (!brand.features.liveTracking) return NextResponse.json({ active: false }, { status: 404 });
  const live = await currentLive().catch(() => null);
  return NextResponse.json({ active: Boolean(live) }, { headers: { "Cache-Control": "no-store" } });
}
