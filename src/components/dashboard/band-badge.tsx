/** ODY-55 §3 : tranche de sérieux A / B / C (équipe uniquement). */
const TONES: Record<string, string> = {
  A: "bg-ok text-white",
  B: "bg-[#FFE9CC] text-[#A35400]",
  C: "bg-fond text-gris border border-bord",
};

export function BandBadge({ band, score }: { band?: string | null; score?: number | null }) {
  if (!band || !TONES[band]) return null;
  return (
    <span
      title={score != null ? `Score de sérieux : ${score}/100` : undefined}
      className={`ml-1.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 align-middle text-[11px] font-extrabold ${TONES[band]}`}
    >
      {band}
    </span>
  );
}
