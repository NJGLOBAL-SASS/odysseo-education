/**
 * ODY-56 · Réglages modifiables dans Paramètres (table app_settings).
 * Lecture tolérante : table absente ou erreur → valeur par défaut.
 */
import "server-only";

import { brand } from "@/brand";
import { prisma } from "@/lib/prisma";

export const SETTING_DEFAULTS = {
  candidate_code_start: brand.codeStart,
  alert_emails: [] as string[],
  alert_push_user_ids: [] as string[],
};
export type SettingKey = keyof typeof SETTING_DEFAULTS;

export async function getSetting<K extends SettingKey>(key: K): Promise<(typeof SETTING_DEFAULTS)[K]> {
  try {
    const rows = await prisma.$queryRawUnsafe<{ value: unknown }[]>(`SELECT value FROM app_settings WHERE key = $1`, key);
    return (rows[0]?.value as (typeof SETTING_DEFAULTS)[K]) ?? SETTING_DEFAULTS[key];
  } catch {
    return SETTING_DEFAULTS[key];
  }
}

export async function setSetting<K extends SettingKey>(key: K, value: (typeof SETTING_DEFAULTS)[K]) {
  await prisma.$executeRawUnsafe(
    `INSERT INTO app_settings (key, value, updated_at) VALUES ($1, $2::jsonb, now())
     ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()`,
    key,
    JSON.stringify(value),
  );
}
