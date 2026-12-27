import { NextRequest, NextResponse } from "next/server";

import { countFormEvent } from "@/lib/form-counters-server";
import { isClientFormEvent } from "@/lib/form-counters";
import { allowAttempt, clientIp } from "@/lib/portal/rate-limit";

/**
 * O5 : ouverture du formulaire et étapes terminées (navigator.sendBeacon). Seul un nombre par jour
 * est gardé. Limite : 60 par IP sur 10 min (empreinte gardée 24 h). Répond toujours 204.
 */
export async function POST(req: NextRequest) {
  let event: unknown;
  try {
    event = (JSON.parse(await req.text()) as { event?: unknown }).event;
  } catch {
    return new NextResponse(null, { status: 400 });
  }
  if (!isClientFormEvent(event)) return new NextResponse(null, { status: 400 });
  try {
    if (await allowAttempt(`form-event|${clientIp(req)}`, 60, 10 * 60_000)) await countFormEvent(event);
  } catch (err) {
    console.error("[formulaire] compteur :", err);
  }
  return new NextResponse(null, { status: 204 });
}
