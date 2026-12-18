"use client";

import { useState, type FormEvent } from "react";

type Fields = { firstName: string; lastName: string; email: string; password: string; confirm: string };
const empty: Fields = { firstName: "", lastName: "", email: "", password: "", confirm: "" };

type ApiResponse = { success?: boolean; message?: string };

export default function InscriptionPage() {
  const [fields, setFields] = useState<Fields>(empty);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const change = (key: keyof Fields, text: string) => {
    setFields(previous => ({ ...previous, [key]: text }));
    setError("");
  };

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || success) return;
    setError("");
    const firstName = fields.firstName.trim();
    const lastName = fields.lastName.trim();
    const email = fields.email.trim().toLowerCase();
    if (!firstName || !lastName) { setError("Nom et prénom obligatoires."); return; }
    if (fields.password.length < 8) { setError("Le mot de passe doit contenir au moins 8 caractères."); return; }
    if (fields.password !== fields.confirm) { setError("Les mots de passe ne correspondent pas."); return; }
    setBusy(true);
    try {
      const response = await fetch("/api/inscription", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ firstName, lastName, email, password: fields.password }),
      });
      const data: ApiResponse = await response.json().catch(() => ({}));
      if (!response.ok || !data.success) {
        setError(data.message || `Inscription impossible (HTTP ${response.status}).`);
        return;
      }
      setSuccess(data.message || "Demande reçue, en attente de validation.");
      setFields(empty);
    } catch {
      setError("Impossible de contacter le serveur. Vos informations ont été conservées.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-12 text-slate-800">
      <section className="mx-auto max-w-2xl rounded-2xl bg-white p-6 shadow-sm md:p-10">
        <p className="mb-2 font-semibold text-blue-700">Association Miréenne Artistique et Culturelle</p>
        <h1 className="mb-3 text-3xl font-bold">Inscription AMAC</h1>
        <p className="mb-7 text-slate-600">Créez votre demande d'adhésion. Votre compte sera en attente de validation par l'association.</p>
        {success ? (
          <div role="status" className="rounded-xl border border-green-300 bg-green-50 p-5 text-green-900">
            <h2 className="mb-2 text-lg font-bold">Demande enregistrée</h2>
            <p>{success}</p>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="firstName" className="mb-1 block font-medium">Prénom *</label>
                <input id="firstName" name="firstName" required autoComplete="given-name" maxLength={100}
                  value={fields.firstName} onChange={e => change("firstName", e.target.value)}
                  disabled={busy} className="w-full rounded-lg border border-slate-300 p-3" />
              </div>
              <div>
                <label htmlFor="lastName" className="mb-1 block font-medium">Nom *</label>
                <input id="lastName" name="lastName" required autoComplete="family-name" maxLength={100}
                  value={fields.lastName} onChange={e => change("lastName", e.target.value)}
                  disabled={busy} className="w-full rounded-lg border border-slate-300 p-3" />
              </div>
            </div>
            <div>
              <label htmlFor="email" className="mb-1 block font-medium">Adresse email *</label>
              <input id="email" name="email" type="email" required autoComplete="email" maxLength={254}
                value={fields.email} onChange={e => change("email", e.target.value)}
                disabled={busy} className="w-full rounded-lg border border-slate-300 p-3" />
            </div>
            <div>
              <label htmlFor="password" className="mb-1 block font-medium">Mot de passe * (8 caractères minimum)</label>
              <input id="password" name="password" type="password" required minLength={8} autoComplete="new-password"
                value={fields.password} onChange={e => change("password", e.target.value)}
                disabled={busy} className="w-full rounded-lg border border-slate-300 p-3" />
            </div>
            <div>
              <label htmlFor="confirm" className="mb-1 block font-medium">Confirmer le mot de passe *</label>
              <input id="confirm" name="confirm" type="password" required minLength={8} autoComplete="new-password"
                value={fields.confirm} onChange={e => change("confirm", e.target.value)}
                disabled={busy} className="w-full rounded-lg border border-slate-300 p-3" />
            </div>
            {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-red-800">{error}</p>}
            <button type="submit" disabled={busy}
              className="rounded-lg bg-blue-700 px-6 py-3 font-semibold text-white hover:bg-blue-800 disabled:opacity-50">
              {busy ? "Enregistrement..." : "Envoyer ma demande d'inscription"}
            </button>
          </form>
        )}
      </section>
    </main>
  );
}
