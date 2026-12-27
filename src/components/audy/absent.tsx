/**
 * Remplace les composants d'Audy dans le build d'Odysseo (voir webpack dans next.config.mjs) :
 * les pages communes aux deux marques les importent, mais Odysseo ne les affiche jamais.
 * Un nouveau composant importé par une page partagée doit être ajouté ici, sinon le build échoue.
 */
const Absent = () => null;

export const AudyHeader = Absent;
export const AudyFooter = Absent;
export const AudyHome = Absent;
export const AudyContact = Absent;
export const AudyEtudes = Absent;
export const AudyAbout = Absent;
export const ApplyHero = Absent;
export const AudyBusinessPage = Absent;
