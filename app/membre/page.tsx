import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { db } from "@/src/prisma/db";

export const instant = false;

export default async function MemberHomePage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/connexion");

  const user = await db.orm.public.User.where({ id: session.user.id }).first();
  if (!user) redirect("/connexion");

  const name = user.firstName || session.user.name || "cher adhérent";
  const active = user.status === "ACTIVE";

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 text-slate-900 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <section className="rounded-2xl bg-gradient-to-br from-blue-800 to-indigo-700 px-6 py-9 text-white shadow-lg sm:px-10">
          <p className="text-sm font-semibold uppercase tracking-widest text-blue-100">Association Miréenne Artistique et Culturelle</p>
          <h1 className="mt-3 text-3xl font-bold sm:text-4xl">Bienvenue dans ton univers artistique, {name} !</h1>
          <p className="mt-4 max-w-3xl text-blue-50">Un lieu pour présenter tes créations réalisées en dehors de l'association et partager tes découvertes, rencontres et expériences artistiques.</p>
          <span className={`mt-5 inline-block rounded-full px-3 py-1 text-sm font-semibold ${active ? "bg-emerald-100 text-emerald-900" : "bg-amber-100 text-amber-900"}`}>
            {active ? "Adhésion active" : user.status === "PENDING" ? "Adhésion en attente de validation" : "Adhésion non active"}
          </span>
        </section>

        {!active ? (
          <section className="mt-8 rounded-xl border border-amber-200 bg-amber-50 p-6">
            <h2 className="text-xl font-semibold">Publication indisponible pour le moment</h2>
            <p className="mt-2 text-slate-700">La publication de contenus personnels est réservée aux adhérents dont le compte est actif. Tu peux consulter les galeries publiques en attendant.</p>
            <Link href="/creations" className="mt-4 inline-block font-semibold text-blue-700 underline">Voir les créations des adhérents</Link>
          </section>
        ) : (
          <section className="mt-9 grid gap-6 md:grid-cols-2" aria-label="Mes publications artistiques">
            <article className="flex flex-col rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
              <div className="text-4xl" aria-hidden="true">🎨</div>
              <h2 className="mt-4 text-2xl font-bold">Mes créations</h2>
              <p className="mt-3 flex-1 text-slate-600">Présente tes peintures, photographies, sculptures et autres œuvres. Ajoute des photos, retouche-les et choisis de les publier ou de les masquer.</p>
              <Link href="/membre/creations" className="mt-6 inline-flex justify-center rounded-lg bg-blue-700 px-5 py-3 font-semibold text-white hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700">Gérer mes créations</Link>
            </article>
            <article className="flex flex-col rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
              <div className="text-4xl" aria-hidden="true">✍️</div>
              <h2 className="mt-4 text-2xl font-bold">Mes expériences</h2>
              <p className="mt-3 flex-1 text-slate-600">Raconte une exposition, un stage, une rencontre avec un artiste ou une découverte culturelle. Illustre tes récits et partage-les avec les visiteurs.</p>
              <Link href="/membre/experiences" className="mt-6 inline-flex justify-center rounded-lg bg-indigo-700 px-5 py-3 font-semibold text-white hover:bg-indigo-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700">Gérer mes expériences</Link>
            </article>
          </section>
        )}

        <section className="mt-9 rounded-2xl border border-slate-200 bg-white p-7">
          <h2 className="text-xl font-bold">Découvrir les publications des adhérents</h2>
          <p className="mt-2 text-slate-600">Les œuvres et récits rendus publics peuvent être consultés par tous les visiteurs du site AMAC.</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link href="/creations" className="rounded-lg border border-blue-200 px-4 py-2 font-semibold text-blue-800 hover:bg-blue-50">Galerie des créations</Link>
            <Link href="/experiences" className="rounded-lg border border-indigo-200 px-4 py-2 font-semibold text-indigo-800 hover:bg-indigo-50">Expériences artistiques</Link>
          </div>
        </section>
      </div>
    </main>
  );
}
