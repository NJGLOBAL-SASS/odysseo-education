"use client";

import { useState } from "react";
import { Check, ClipboardCopy } from "lucide-react";

import { copyText } from "@/lib/copy-text";

/** ODY-55 §5 : copie le profil complet (texte préparé côté serveur, sans numéro de passeport). */
export function CopyProfileButton({ text, label, done }: { text: string; label: string; done: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        if (!(await copyText(text))) return;
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
      }}
      className="btn-sm-dark"
    >
      {copied ? <Check className="h-4 w-4" /> : <ClipboardCopy className="h-4 w-4" />}
      {copied ? done : label}
    </button>
  );
}
