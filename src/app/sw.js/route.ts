import { buildServiceWorker } from "@/brand/service-worker";

/** Service worker (PWA équipe + notifications de l'espace étudiant), généré au build pour la marque active. */
export const dynamic = "force-static";

export function GET() {
  return new Response(buildServiceWorker(), {
    headers: { "Content-Type": "application/javascript; charset=utf-8", "Cache-Control": "public, max-age=0, must-revalidate" },
  });
}
