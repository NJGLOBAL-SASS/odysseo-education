/* eslint-disable react/no-unescaped-entities -- contenu juridique en prose française/anglaise */
import { setRequestLocale } from "next-intl/server";

import {
  LegalPageShell,
  LegalSection,
} from "@/components/legal/legal-page-shell";
import { legalPageMetadata } from "@/lib/seo";
import { brand } from "@/brand";

const LAST_UPDATED = { fr: "27 octobre 2026", en: "October 27, 2026" };
// const PLACEHOLDER_NOTICE_FR =
//   "Les informations marquées [à compléter] doivent être renseignées par Odysseo Education avant la mise en ligne, conformément à la réglementation applicable dans son pays d'immatriculation.";
// const PLACEHOLDER_NOTICE_EN =
//   "Information marked [to complete] must be filled in by Odysseo Education before going live, in line with the regulations applicable in its country of registration.";

export function generateMetadata({ params }: { params: { locale: string } }) {
  return legalPageMetadata("/mentions-legales", params.locale);
}

/** Éditeur décrit par un texte (Audy : activité en ligne, sans siège) + contacts affichés. */
function PublisherNotice({ locale }: { locale: "fr" | "en" }) {
  const wa = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || brand.contacts.whatsapp).replace(/\D/g, "");
  return (
    <>
      <p>{brand.legal.publisher![locale]}</p>
      <ul>
        <li>
          Contact : WhatsApp{" "}
          <a href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer">
            {brand.contacts.whatsappDisplay}
          </a>
        </li>
        {brand.contacts.email && (
          <li>
            E-mail : <a href={`mailto:${brand.contacts.email}`}>{brand.contacts.email}</a>
          </li>
        )}
      </ul>
    </>
  );
}

export default function LegalNoticePage({
  params,
}: {
  params: { locale: string };
}) {
  setRequestLocale(params.locale);
  const isFr = params.locale !== "en";

  if (!isFr) {
    return (
      <LegalPageShell
        title="Legal Notice"
        updatedAt={`Last updated: ${LAST_UPDATED.en}`}
      >
        {/* <div className="mb-8 rounded-brand border-[1.5px] border-[#E8D26B] bg-[#FFF8D6] p-3.5 text-sm text-[#5B4A00]">
          {PLACEHOLDER_NOTICE_EN}
        </div> */}

        <LegalSection title="1. Website publisher">
          {brand.legal.publisher ? (
            <PublisherNotice locale="en" />
          ) : (
          <ul>
            <li>Name: {brand.name}</li>
            <li>Legal form: WOEF </li>
            <li>Registered address: Zhenjiang -Dantu -212002</li>
            {/* <li>Business registration number: [to complete]</li> */}
            <li>Publication director: Dr Jiresse NGUETSA </li>
            <li>
              Contact:{" "}
              <a href={`mailto:${brand.contacts.email}`}>
                {brand.contacts.email}
              </a>
            </li>
          </ul>
          )}
        </LegalSection>

        <LegalSection title="2. Hosting">
          <ul>
            <li>
              Website and dashboard: <strong>Vercel Inc.</strong>, 440 N Barranca Ave #4133,
              Covina, CA 91723, United States — vercel.com
            </li>
            <li>
              Database: <strong>Neon</strong> (Databricks, Inc.), cloud hosting in the United
              States — neon.tech
            </li>
          </ul>
        </LegalSection>

        <LegalSection title="3. Intellectual property">
          <p>
            The {brand.name} name, logo and visual identity, as well as the
            content published on this site, are the property of {brand.name}{" "}
            and may not be reproduced without prior written consent.
          </p>
        </LegalSection>

        <LegalSection title="4. Hyperlinks">
          <p>
            This site may contain links to third-party sites (e.g. WhatsApp,
            university websites). {brand.name} is not responsible for the
            content or practices of these third-party sites.
          </p>
        </LegalSection>

        <LegalSection title="5. Liability">
          <p>
            {brand.name} makes every effort to ensure the accuracy of the
            information published on this site but cannot guarantee it is
            complete, accurate or up to date at all times.
          </p>
        </LegalSection>
      </LegalPageShell>
    );
  }

  return (
    <LegalPageShell
      title="Mentions légales"
      updatedAt={`Dernière mise à jour : ${LAST_UPDATED.fr}`}
    >
      {/* <div className="mb-8 rounded-brand border-[1.5px] border-[#E8D26B] bg-[#FFF8D6] p-3.5 text-sm text-[#5B4A00]">
        {PLACEHOLDER_NOTICE_FR}
      </div> */}

      <LegalSection title="1. Éditeur du site">
        {brand.legal.publisher ? (
          <PublisherNotice locale="fr" />
        ) : (
        <ul>
          <li>Nom : {brand.name}</li>
          <li>Forme juridique : WOEF</li>
          <li>Siège social : Zhenjiang -Dantu -212002</li>
          {/* <li>Numéro d'immatriculation (RCCM ou équivalent) : [à compléter]</li> */}
          <li>Directeur de la publication : Dr. Jiresse NGUETSA </li>
          <li>
            Contact :{" "}
            <a href={`mailto:${brand.contacts.email}`}>
              {brand.contacts.email}
            </a>
          </li>
        </ul>
        )}
      </LegalSection>

      <LegalSection title="2. Hébergement">
        <ul>
          <li>
            Site et tableau de bord : <strong>Vercel Inc.</strong>, 440 N
            Barranca Ave #4133, Covina, CA 91723, États-Unis — vercel.com
          </li>
          <li>
            Base de données : <strong>Neon</strong> (Databricks, Inc.),
            hébergement cloud aux États-Unis — neon.tech
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="3. Propriété intellectuelle">
        <p>
          Le nom, le logo et l'identité visuelle {brand.name}, ainsi que
          les contenus publiés sur ce site, sont la propriété d'{brand.name}{" "}
          et ne peuvent être reproduits sans accord écrit préalable.
        </p>
      </LegalSection>

      <LegalSection title="4. Liens hypertextes">
        <p>
          Ce site peut contenir des liens vers des sites tiers (WhatsApp, sites
          d'universités, etc.). {brand.name} n'est pas responsable du
          contenu ni des pratiques de ces sites tiers.
        </p>
      </LegalSection>

      <LegalSection title="5. Responsabilité">
        <p>
          {brand.name} s'efforce d'assurer l'exactitude des informations
          publiées sur ce site, sans pouvoir garantir qu'elles soient complètes,
          exactes ou à jour à tout moment.
        </p>
      </LegalSection>
    </LegalPageShell>
  );
}
