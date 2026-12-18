"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";

export default function ConnexionPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(
    e: React.FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const result = await signIn("credentials", {
        email: email.trim().toLowerCase(),
        password,
        redirect: false,
      });

      if (!result || result.error) {
        setError(
          "Connexion impossible. Vérifiez vos identifiants et l'activation de votre compte."
        );
        return;
      }

      router.replace("/");
      router.refresh();
    } catch (err) {
      console.error("Erreur connexion :", err);
      setError("Une erreur est survenue pendant la connexion.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-8">

        <div className="text-center mb-8">
          <Image
            src="/logo-amac.png"
            alt="Logo AMAC"
            width={150}
            height={150}
            className="mx-auto mb-4"
          />

          <h1 className="text-3xl font-bold text-slate-800">
            Connexion
          </h1>

          <p className="text-slate-600 mt-2">
            Association Miréenne Artistique et Culturelle
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-6 p-4 rounded-lg bg-red-50 text-red-700 text-sm"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">

          <div>
            <label
              htmlFor="email"
              className="block text-sm font-medium text-slate-700 mb-2"
            >
              Adresse email
            </label>

            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
              className="w-full border border-slate-300 rounded-lg px-4 py-3 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="votre@email.fr"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="block text-sm font-medium text-slate-700 mb-2"
            >
              Mot de passe
            </label>

            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
              className="w-full border border-slate-300 rounded-lg px-4 py-3 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Votre mot de passe"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold py-3 rounded-lg transition-colors"
          >
            {loading ? "Connexion en cours..." : "Se connecter"}
          </button>

        </form>

        <div className="mt-8 text-center text-sm text-slate-600">
          Vous n'êtes pas encore adhérent ?
          <Link
            href="/inscription"
            className="ml-2 text-blue-600 font-semibold hover:underline"
          >
            S'inscrire
          </Link>
        </div>

        <div className="mt-6 text-center">
          <Link
            href="/"
            className="text-sm text-slate-500 hover:text-blue-600"
          >
            Retour à l'accueil
          </Link>
        </div>

      </div>
    </main>
  );
}