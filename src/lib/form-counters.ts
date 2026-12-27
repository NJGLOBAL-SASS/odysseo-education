/**
 * O5 : compteurs quotidiens du formulaire (ouvertures et étapes terminées), sans aucune donnée
 * personnelle : un nombre par jour et par étape. Module pur : utilisable côté navigateur.
 */
export const CLIENT_FORM_EVENTS = ["open", "gate", "step1", "step2", "step3"] as const;
export type ClientFormEvent = (typeof CLIENT_FORM_EVENTS)[number];
/** « sent » et « short » sont comptés par le serveur, à l'enregistrement. */
export const FORM_EVENTS = [...CLIENT_FORM_EVENTS, "sent", "short"] as const;
export type FormEvent = (typeof FORM_EVENTS)[number];

export function isClientFormEvent(v: unknown): v is ClientFormEvent {
  return typeof v === "string" && (CLIENT_FORM_EVENTS as readonly string[]).includes(v);
}
