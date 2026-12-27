/**
 * ODY-53 : famille de filières (slugs du catalogue) déduite du nom d'un programme de la base,
 * qui n'a pas de famille. Sert au moteur (pertinence avec les domaines du profil) et au filtre
 * « Domaine » de /offres. Module pur. Premier motif qui correspond = famille retenue.
 */
const RULES: [RegExp, string][] = [
  [/pharma|materia medica/, "pharmacie"],
  [/medic|surgery|oncolog|pediatric|patholog|immunolog|clinical|nursing|mbbs|stomatolog|dentist/, "medecine-sante"],
  [/biolog|biotech|bio-?medical/, "biologie-biotechnologies"],
  [/computer|software|artificial intelligence|\bai\b|electronic information|communication engineering|information and communication|network|data science|telecom/, "informatique-ia-electronique-telecoms"],
  [/business|management|marketing|commerce|trade|econom|financ|accounting|mba|tourism/, "economie-gestion-finance-commerce"],
  [/\blaw\b|public administration|social work|political|sociolog|international relations/, "droit-administration-sciences-sociales"],
  [/aeronaut|aviation|civil|architect|traffic|transport|vehicle|low-altitude|hydraulic|water conservancy/, "aeronautique-genie-civil-architecture-transports"],
  [/mechanic|electrical|power|control|automation|thermophysic|energy|industrial design/, "genie-mecanique-electrique-energie-automatique"],
  [/material|chemi|metallurg|nano/, "materiaux-chimie-nanotechnologies"],
  [/petrol|geolog|mining|safety/, "petrole-geologie-mines-securite"],
  [/environment|ecolog|resources and environment|meteorolog/, "environnement-ecologie-meteo"],
  [/agricult|food|veterinar|agronom/, "agronomie-veterinaire-agroalimentaire"],
  [/mathemat|physics|statistic/, "mathematiques-physique"],
  [/physical education|sport/, "sport"],
  [/chinese language|international chinese|chinese language and literature/, "langue-chinoise"],
  [/english|japanese|foreign language|literature|pedagog|education|design|performance|library|information resources|multimedia/, "education-langues-lettres-communication"],
];

export function familleDuProgramme(programName: string, cycle: string): string[] {
  if (cycle === "langue") return ["langue-chinoise"];
  const n = programName.toLowerCase();
  for (const [re, fam] of RULES) if (re.test(n)) return [fam];
  return [];
}
