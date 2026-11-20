"use client";

import { Download } from "lucide-react";

type Video = { id: string; fileName: string; fileSize: number };

/** Vidéos du kit sur la page du partenaire : lecture sur place et téléchargement (compté). */
export function KitVideoList({ slug, code, videos }: { slug: string; code: string; videos: Video[] }) {
  const base = `/api/kit/${encodeURIComponent(slug)}/${encodeURIComponent(code)}`;
  const track = () =>
    fetch(`${base}/view`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "video_telechargee" }),
      keepalive: true,
    }).catch(() => undefined);

  return (
    <section className="space-y-3">
      <h2 className="text-sm font-extrabold uppercase tracking-wide text-gris">{videos.length > 1 ? "Vidéos à poster" : "Vidéo à poster"}</h2>
      {videos.map((v) => (
        <div key={v.id} className="card space-y-2 p-3">
          <video src={`${base}/video/${v.id}`} controls playsInline preload="metadata" className="w-full rounded-[10px] bg-noir" />
          <a href={`${base}/video/${v.id}?download`} download={v.fileName} onClick={track} className="btn-ghost w-full">
            <Download className="h-5 w-5" /> Télécharger la vidéo
            <span className="text-sm font-normal text-gris">({(v.fileSize / 1024 / 1024).toLocaleString("fr-FR", { maximumFractionDigits: 1 })} Mo)</span>
          </a>
        </div>
      ))}
    </section>
  );
}
