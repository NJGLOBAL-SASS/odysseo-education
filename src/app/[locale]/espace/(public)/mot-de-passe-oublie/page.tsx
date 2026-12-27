import { getTranslations, setRequestLocale } from "next-intl/server";

import { Link } from "@/i18n/navigation";
import { ForgotForm } from "@/components/portal/auth-forms";
import { brand } from "@/brand";

export async function generateMetadata() {
  return { title: (await getTranslations("portal.forgot"))("title") };
}

export default async function PortalForgotPage({ params }: { params: { locale: string } }) {
  setRequestLocale(params.locale);
  const t = await getTranslations("portal.forgot");
  return (
    <div className="card p-5 sm:p-6">
      <h1 className="text-2xl font-extrabold">{t("title")}</h1>
      <p className="mb-5 mt-1 text-[15px] text-gris">
        {brand.features.emails
          ? t("intro")
          : params.locale === "en"
            ? "Write to your advisor on WhatsApp: they will send you a new link to choose your password."
            : "Écrivez à votre conseiller sur WhatsApp : il vous envoie un nouveau lien pour choisir votre mot de passe."}
      </p>
      {brand.features.emails ? (
        <ForgotForm />
      ) : (
        // D12 : pas d'e-mails (Audy) : le conseiller envoie un nouveau lien sur WhatsApp.
        <a
          href={`https://wa.me/${(process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || brand.contacts.whatsapp).replace(/\D/g, "")}?text=${encodeURIComponent(
            params.locale === "en"
              ? `Hello ${brand.shortName}, I forgot the password of my personal space.`
              : `Bonjour ${brand.shortName}, j'ai oublié le mot de passe de mon espace Mon dossier.`,
          )}`}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-primary w-full"
        >
          {params.locale === "en" ? "Ask for a new link on WhatsApp" : "Demander un nouveau lien sur WhatsApp"}
        </a>
      )}
      <p className="mt-5 text-center text-[14px]">
        <Link href="/espace/connexion" className="font-semibold underline underline-offset-2">
          {t("back")}
        </Link>
      </p>
    </div>
  );
}
