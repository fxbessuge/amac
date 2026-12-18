import Link from "next/link";
import { redirect } from "next/navigation";

import { auth } from "@/auth";
import { db } from "@/src/prisma/db";

// Autoriser le rendu dynamique de la page administrateur
export const instant = false;

export default async function AdminPage() {
  // Vérification de la session
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/connexion");
  }

  // Vérification des droits dans PostgreSQL
  const user = await db.orm.public.User
    .where({ id: session.user.id })
    .first();

  if (
    !user ||
    user.role !== "ADMIN" ||
    user.status !== "ACTIVE"
  ) {
    redirect("/");
  }

  const sections = [
    {
      title: "Gestion des adhérents",
      description:
        "Consulter les inscriptions et gérer les adhérents de l'association.",
      href: "/admin/users",
      icon: "👥",
    },
    {
      title: "Gestion des événements",
      description:
        "Créer et consulter les événements de l'association.",
      href: "/admin/events",
      icon: "📅",
    },
    {
      title: "Galerie officielle",
      description:
        "Ajouter des œuvres, télécharger des photographies et gérer les publications.",
      href: "/admin/galerie",
      icon: "🎨",
    },
  ];

  return (
    <main className="min-h-screen bg-slate-50 px-6 py-12">
      <div className="mx-auto max-w-6xl">

        {/* EN-TÊTE */}

        <header className="mb-12">
          <p className="font-semibold text-blue-700">
            Association Miréenne Artistique et Culturelle
          </p>

          <h1 className="mt-3 text-4xl font-bold text-slate-900">
            Administration AMAC
          </h1>

          <p className="mt-4 text-slate-600">
            Bienvenue dans votre espace d'administration.
          </p>
        </header>

        {/* TABLEAU DE BORD */}

        <section>
          <h2 className="mb-6 text-2xl font-bold text-slate-800">
            Tableau de bord
          </h2>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {sections.map((section) => (
              <Link
                key={section.href}
                href={section.href}
                className="group rounded-2xl border border-slate-200 bg-white p-7 shadow-sm transition hover:border-blue-400 hover:shadow-lg"
              >
                <div className="mb-5 text-4xl">
                  {section.icon}
                </div>

                <h3 className="text-xl font-bold text-slate-900 group-hover:text-blue-700">
                  {section.title}
                </h3>

                <p className="mt-3 text-sm leading-6 text-slate-600">
                  {section.description}
                </p>

                <div className="mt-6 font-semibold text-blue-700">
                  Accéder →
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* RETOUR */}

        <footer className="mt-12">
          <Link
            href="/"
            className="inline-flex rounded-lg border border-slate-300 bg-white px-5 py-3 font-medium text-slate-700 hover:bg-slate-100"
          >
            ← Retour à l'accueil
          </Link>
        </footer>

      </div>
    </main>
  );
}
