import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Atelier d’aquarelle | AMAC",
  description:
    "Découvrez l’atelier d’aquarelle de l’Association Miréenne Artistique et Culturelle à Miré.",
};

const etapes = [
  {
    numero: "01",
    titre: "Observer",
    description:
      "Prendre le temps de regarder les formes, les lumières et les couleurs pour préparer sa composition.",
  },
  {
    numero: "02",
    titre: "Expérimenter",
    description:
      "Explorer les mélanges, la transparence de l’eau, les nuances et les effets de matière.",
  },
  {
    numero: "03",
    titre: "Créer",
    description:
      "Développer son expression artistique, à son rythme, dans un esprit de partage.",
  },
];

export default function AtelierPage() {
  return (
    <main className="min-h-screen bg-[#f7f8f6] text-slate-800">
      <section className="relative overflow-hidden bg-gradient-to-br from-sky-100 via-white to-emerald-100 px-6 py-20 md:py-28">
        <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-sky-300/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-0 h-72 w-72 rounded-full bg-emerald-300/25 blur-3xl" />
        <div className="relative mx-auto max-w-6xl">
          <p className="mb-5 inline-block rounded-full bg-white/80 px-4 py-2 text-sm font-semibold tracking-wide text-sky-800 shadow-sm">
            AMAC · Association Miréenne Artistique et Culturelle
          </p>
          <h1 className="max-w-3xl text-4xl font-bold leading-tight tracking-tight text-slate-900 md:text-6xl">
            Atelier d’aquarelle
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-700 md:text-xl">
            Un moment pour découvrir les couleurs, apprendre à regarder autrement
            et prendre plaisir à créer ensemble, à Miré.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <a href="#infos" className="rounded-xl bg-sky-800 px-6 py-3 font-semibold text-white transition hover:bg-sky-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-800">
              Horaires et lieu
            </a>
            <Link href="/galerie" className="rounded-xl border border-sky-800/20 bg-white px-6 py-3 font-semibold text-sky-900 transition hover:bg-sky-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-800">
              Découvrir la galerie
            </Link>
          </div>
        </div>
      </section>

      <section id="infos" className="mx-auto max-w-6xl scroll-mt-8 px-6 py-16">
        <div className="grid gap-8 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <p className="font-semibold uppercase tracking-widest text-sky-800">Informations pratiques</p>
            <h2 className="mt-3 text-3xl font-bold text-slate-900">Retrouvons-nous à l’atelier</h2>
            <p className="mt-4 leading-7 text-slate-600">
              L’atelier d’aquarelle de l’AMAC est un rendez-vous dédié à la pratique artistique et aux échanges autour de la création.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div aria-hidden="true" className="mb-4 text-3xl">📅</div>
              <h3 className="font-semibold text-slate-900">Quand ?</h3>
              <p className="mt-2 text-lg font-bold text-sky-900">Le lundi</p>
              <p className="mt-1 text-slate-600">19 h 30 à 21 h 30</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div aria-hidden="true" className="mb-4 text-3xl">📍</div>
              <h3 className="font-semibold text-slate-900">Où ?</h3>
              <p className="mt-2 text-lg font-bold text-sky-900">Salle de la Boule de Fort</p>
              <p className="mt-1 text-slate-600">Miré</p>
            </div>
          </div>
        </div>
      </section>

      <section id="tarifs" className="border-y border-slate-200 bg-sky-50 px-6 py-16">
        <div className="mx-auto max-w-6xl">
          <p className="font-semibold uppercase tracking-widest text-sky-800">Adhésion à l’association</p>
          <h2 className="mt-3 text-3xl font-bold text-slate-900">Tarifs annuels</h2>
          <p className="mt-4 max-w-3xl leading-7 text-slate-600">
            La deuxième personne bénéficie d’une réduction de 50 % sur sa cotisation annuelle.
          </p>
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            <article className="rounded-2xl border border-sky-200 bg-white p-7 shadow-sm">
              <h3 className="text-xl font-bold text-slate-900">Habitants de Miré</h3>
              <p className="mt-4 text-4xl font-bold text-sky-800">30 € <span className="text-base font-normal text-slate-600">/ an pour une personne</span></p>
              <div className="mt-5 space-y-2 border-t border-slate-100 pt-5 text-slate-700">
                <p>Deuxième personne : <strong>15 € / an</strong></p>
                <p>Total pour deux personnes : <strong>45 € / an</strong></p>
              </div>
            </article>
            <article className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
              <h3 className="text-xl font-bold text-slate-900">Personnes extérieures à Miré</h3>
              <p className="mt-4 text-4xl font-bold text-sky-800">40 € <span className="text-base font-normal text-slate-600">/ an pour une personne</span></p>
              <div className="mt-5 space-y-2 border-t border-slate-100 pt-5 text-slate-700">
                <p>Deuxième personne : <strong>20 € / an</strong></p>
                <p>Total pour deux personnes : <strong>60 € / an</strong></p>
              </div>
            </article>
          </div>
        </div>
      </section>

      <section className="bg-white px-6 py-16">
        <div className="mx-auto max-w-6xl">
          <div className="max-w-2xl">
            <p className="font-semibold uppercase tracking-widest text-sky-800">L’esprit de l’atelier</p>
            <h2 className="mt-3 text-3xl font-bold text-slate-900">Apprendre et créer à son rythme</h2>
            <p className="mt-4 leading-7 text-slate-600">
              L’aquarelle invite à explorer l’eau, la couleur et la lumière. Voici quelques pistes de découverte autour desquelles chacun peut développer sa pratique.
            </p>
          </div>
          <div className="mt-9 grid gap-5 md:grid-cols-3">
            {etapes.map((item) => (
              <article key={item.numero} className="rounded-2xl border border-slate-200 bg-[#f7fafb] p-7">
                <span className="text-3xl font-bold text-sky-700/60">{item.numero}</span>
                <h3 className="mt-5 text-xl font-bold text-slate-900">{item.titre}</h3>
                <p className="mt-3 leading-7 text-slate-600">{item.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-16">
        <div className="rounded-3xl bg-slate-900 p-8 text-white md:p-12">
          <h2 className="text-3xl font-bold">Envie de découvrir les créations AMAC ?</h2>
          <p className="mt-4 max-w-2xl leading-7 text-slate-200">
            Retrouvez les œuvres publiées dans la galerie officielle de l’association.
          </p>
          <Link href="/galerie" className="mt-7 inline-block rounded-xl bg-white px-6 py-3 font-semibold text-slate-900 hover:bg-sky-100">
            Voir les œuvres
          </Link>
        </div>
        <div className="mt-8">
          <Link href="/" className="font-medium text-sky-900 underline underline-offset-4 hover:text-sky-700">
            ← Retour à l’accueil
          </Link>
        </div>
      </section>
    </main>
  );
}
