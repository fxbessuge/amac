"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { signOut } from "next-auth/react";

export default function ChangerMotDePassePage() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  async function handleSubmit(
    e: React.FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    if (loading || success) return;

    setError("");

    if (newPassword.length < 12) {
      setError(
        "Le nouveau mot de passe doit contenir au moins 12 caractères."
      );
      return;
    }

    if (new TextEncoder().encode(newPassword).length > 72) {
      setError("Le mot de passe est trop long.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Les nouveaux mots de passe ne correspondent pas.");
      return;
    }

    if (currentPassword === newPassword) {
      setError(
        "Le nouveau mot de passe doit être différent de l'ancien."
      );
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/user/change-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          currentPassword,
          newPassword,
          confirmPassword,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Une erreur est survenue.");
        return;
      }

      setSuccess(true);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch {
      setError("Impossible de contacter le serveur.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-12">
      <div className="bg-white shadow-lg rounded-2xl p-8 w-full max-w-md">

        <div className="text-center mb-8">
          <Image
            src="/logo-amac.png"
            alt="Logo AMAC"
            width={140}
            height={140}
            className="mx-auto mb-4"
          />

          <h1 className="text-2xl font-bold text-slate-800">
            Changer mon mot de passe
          </h1>

          <p className="text-slate-600 mt-2">
            Association Miréenne Artistique et Culturelle
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="bg-red-50 text-red-700 p-4 rounded-lg mb-6"
          >
            {error}
            {error === "Vous devez être connecté." && (
              <Link
                href="/connexion"
                className="block mt-2 font-semibold underline"
              >
                Se connecter
              </Link>
            )}
          </div>
        )}

        {success ? (
          <div className="text-center" aria-live="polite">
            <p
              role="status"
              className="bg-green-50 text-green-700 p-4 rounded-lg mb-6"
            >
              Votre mot de passe a été modifié avec succès.
            </p>

            <p className="text-slate-600 mb-5">
              Reconnectez-vous avec votre nouveau mot de passe.
            </p>

            <button
              type="button"
              onClick={() =>
                signOut({ callbackUrl: "/connexion" })
              }
              className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-semibold"
            >
              Se reconnecter
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">

            <div>
              <label
                htmlFor="currentPassword"
                className="block font-medium text-slate-700 mb-2"
              >
                Mot de passe actuel
              </label>

              <input
                id="currentPassword"
                type="password"
                required
                autoComplete="current-password"
                value={currentPassword}
                onChange={(e) =>
                  setCurrentPassword(e.target.value)
                }
                className="w-full border border-slate-300 rounded-lg px-4 py-3 text-slate-900 focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="newPassword"
                className="block font-medium text-slate-700 mb-2"
              >
                Nouveau mot de passe
              </label>

              <input
                id="newPassword"
                type="password"
                required
                minLength={12}
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) =>
                  setNewPassword(e.target.value)
                }
                className="w-full border border-slate-300 rounded-lg px-4 py-3 text-slate-900 focus:ring-2 focus:ring-blue-500 outline-none"
              />

              <p className="text-sm text-slate-500 mt-1">
                Minimum 12 caractères.
              </p>
            </div>

            <div>
              <label
                htmlFor="confirmPassword"
                className="block font-medium text-slate-700 mb-2"
              >
                Confirmer le nouveau mot de passe
              </label>

              <input
                id="confirmPassword"
                type="password"
                required
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) =>
                  setConfirmPassword(e.target.value)
                }
                className="w-full border border-slate-300 rounded-lg px-4 py-3 text-slate-900 focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white py-3 rounded-lg font-semibold"
            >
              {loading
                ? "Modification en cours..."
                : "Modifier mon mot de passe"}
            </button>

          </form>
        )}

        <div className="text-center mt-6">
          <Link
            href="/"
            className="text-blue-600 hover:underline text-sm"
          >
            Retour à l'accueil
          </Link>
        </div>

      </div>
    </main>
  );
}