import { ForgotPasswordForm } from "@/components/auth/password-reset-forms";
import { brand } from "@/brand";

export default function ForgotPasswordPage() {
  // D12 : marque sans e-mails (Audy) : un administrateur renvoie un lien d'activation (copié, envoyé sur WhatsApp).
  if (!brand.features.emails) {
    return (
      <div className="card p-6">
        <h1 className="text-2xl font-extrabold">Mot de passe oublié</h1>
        <p className="mt-2 text-[15px] text-gris">
          Demandez à un administrateur de l&apos;équipe de vous renvoyer un lien d&apos;activation depuis la page Équipe :
          il vous l&apos;enverra sur WhatsApp.
        </p>
      </div>
    );
  }
  return <ForgotPasswordForm />;
}
