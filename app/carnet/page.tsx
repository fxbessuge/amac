import Link from "next/link";
import { Suspense } from "react";
import { io } from "next/cache";
import { db } from "@/src/prisma/db";

export const instant = false;

async function Articles() {
  await io();
  const articles = await db.orm.public.BlogArticle.where({ isPublished: true }).all();
  articles.sort((a, b) => new Date(b.publishedAt ?? b.createdAt).getTime() - new Date(a.publishedAt ?? a.createdAt).getTime());
  return <section className="mt-10 grid gap-7 sm:grid-cols-2 lg:grid-cols-3" aria-label="Articles publiés">
    {articles.map(article => <article key={article.id} className="overflow-hidden rounded-2xl border border-amber-100 bg-white shadow-sm transition-shadow hover:shadow-lg">
      <Link href={`/carnet/${article.slug}`} className="block h-full focus-visible:outline-2 focus-visible:outline-indigo-700">
        {article.coverImage ? <img src={article.coverImage} alt="" className="h-52 w-full bg-stone-100 object-cover" /> : <div className="flex h-52 items-center justify-center bg-gradient-to-br from-amber-100 to-indigo-100 text-5xl" aria-hidden="true">🎨</div>}
        <div className="p-6"><span className="text-xs font-bold uppercase tracking-widest text-indigo-700">{article.category || "Arts et culture"}</span>
          <h2 className="mt-3 text-xl font-bold text-slate-900">{article.title}</h2>
          {article.excerpt && <p className="mt-3 line-clamp-4 text-sm leading-relaxed text-slate-600">{article.excerpt}</p>}
          <p className="mt-5 text-sm font-semibold text-indigo-700">Lire l’article →</p>
        </div>
      </Link>
    </article>)}
    {articles.length === 0 && <p className="col-span-full rounded-xl bg-white p-8 text-slate-600">Aucun article publié pour le moment. Revenez bientôt !</p>}
  </section>;
}
export default function CarnetPage() {
  return <main className="min-h-screen bg-stone-50 px-4 py-12 text-slate-900 sm:px-6"><div className="mx-auto max-w-6xl">
    <header className="rounded-3xl bg-gradient-to-br from-indigo-900 via-indigo-800 to-amber-700 px-7 py-12 text-white shadow-lg sm:px-12">
      <p className="text-sm font-bold uppercase tracking-[0.2em] text-amber-100">Association Miréenne Artistique et Culturelle</p>
      <h1 className="mt-4 text-4xl font-bold sm:text-5xl">Le Carnet de l’AMAC</h1>
      <p className="mt-5 max-w-2xl text-lg leading-relaxed text-indigo-50">Conseils pratiques, découvertes artistiques, matériel et inspirations à partager.</p>
    </header>
    <Suspense fallback={<p className="mt-10 rounded-xl bg-white p-6 text-slate-600">Chargement des articles…</p>}><Articles /></Suspense>
  </div></main>;
}
