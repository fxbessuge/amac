import { db } from "@/src/prisma/db";
import { Suspense } from "react";
import { io } from "next/cache";
export const instant = false;
async function ListeExperiences() {
  await io();
  const experiences = await db.orm.public.ArtisticExperience.where({ isPublished: true }).all();
  experiences.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  return <main className="mx-auto max-w-6xl px-4 py-10 text-zinc-900"><h1 className="text-3xl font-bold">Expériences artistiques des adhérents</h1><p className="mt-2 text-zinc-600">Découvrez leurs rencontres, visites et découvertes culturelles.</p><div className="mt-8 grid gap-6 md:grid-cols-2">{experiences.map(item => <article key={item.id} className="overflow-hidden rounded-xl border bg-white shadow-sm">{(item.imageUrls ?? [])[0] && <img src={(item.imageUrls ?? [])[0] ?? ""} alt={item.title} className="h-64 w-full bg-zinc-100 object-contain" />}<div className="p-6"><h2 className="text-xl font-semibold">{item.title}</h2><p className="mt-1 text-sm text-zinc-600">{item.category || "Expérience artistique"}{item.experienceDate ? ` · ${new Intl.DateTimeFormat("fr-FR", { timeZone: "UTC", day: "2-digit", month: "long", year: "numeric" }).format(new Date(item.experienceDate))}` : ""}</p><p className="mt-4 whitespace-pre-wrap leading-relaxed">{item.content}</p>{(item.imageUrls ?? []).length > 1 && <div className="mt-4 grid grid-cols-2 gap-2">{(item.imageUrls ?? []).slice(1).map((url, i) => <img key={`${url}-${i}`} src={url ?? ""} alt={`${item.title}, photographie ${i + 2}`} className="h-40 w-full rounded object-contain bg-zinc-100" />)}</div>}</div></article>)}</div>{experiences.length === 0 && <p className="mt-8 text-zinc-600">Aucune expérience publiée pour le moment.</p>}</main>;
}

export default function ExperiencesPubliques() {
  return <Suspense fallback={<main className="mx-auto max-w-6xl px-4 py-10"><h1 className="text-3xl font-bold">Expériences artistiques des adhérents</h1><p className="mt-4">Chargement des expériences…</p></main>}><ListeExperiences /></Suspense>;
}
