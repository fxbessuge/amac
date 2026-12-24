import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { io } from "next/cache";
import { db } from "@/src/prisma/db";
import { videoId, type Block } from "@/src/lib/carnet";

export const instant = false;

type Props = { params: Promise<{ slug: string }> };
function RenderBlock({ block }: { block: Block }) {
  switch (block.type) {
    case "heading": return <h2 className="mt-10 text-2xl font-bold text-indigo-900">{block.text}</h2>;
    case "paragraph": return <p className="mt-5 whitespace-pre-wrap leading-8 text-slate-700">{block.text}</p>;
    case "tip": return <aside className="mt-7 rounded-xl border-l-4 border-amber-500 bg-amber-50 p-5"><p className="mb-2 font-bold text-amber-900">💡 Conseil de l’AMAC</p><p className="whitespace-pre-wrap leading-7 text-slate-800">{block.text}</p></aside>;
    case "list": return <ul className="mt-5 list-disc space-y-2 pl-7 leading-7 text-slate-700">{block.text.split("\n").filter(Boolean).map((line, i) => <li key={i}>{line}</li>)}</ul>;
    case "image": return /^\/carnet\/[a-f0-9-]{36}\.webp$/.test(block.text) ? <figure className="my-8"><img src={block.text} alt="Illustration de l’article" className="max-h-[650px] w-full rounded-xl bg-stone-100 object-contain" /></figure> : null;
    case "video": { const id = videoId(block.text); return id ? <div className="my-8 aspect-video overflow-hidden rounded-xl bg-slate-950"><iframe title="Vidéo associée à l’article" src={`https://www.youtube-nocookie.com/embed/${id}`} loading="lazy" allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; web-share" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen className="h-full w-full" /></div> : null; }
    default: return null;
  }
}
function isBlock(value: unknown): value is Block {
  if (!value || typeof value !== "object") return false;
  const b = value as Record<string, unknown>;
  return typeof b.text === "string" && ["paragraph", "heading", "tip", "list", "image", "video"].includes(String(b.type));
}
async function Article({ params }: Props) {
  const { slug } = await params;
  await io();
  const article = await db.orm.public.BlogArticle.where({ slug, isPublished: true }).first();
  if (!article) notFound();
  const blocks = Array.isArray(article.content) ? article.content.filter(isBlock) : [];
  return <article className="mx-auto max-w-3xl rounded-2xl bg-white px-5 py-9 shadow-sm sm:px-12">
    <Link href="/carnet" className="font-semibold text-indigo-700 hover:underline">← Tous les articles</Link>
    <header className="mt-8"><p className="text-sm font-bold uppercase tracking-widest text-amber-700">{article.category || "Arts et culture"}</p>
      <h1 className="mt-3 text-3xl font-bold leading-tight text-slate-900 sm:text-4xl">{article.title}</h1>
      {article.excerpt && <p className="mt-5 text-lg leading-8 text-slate-600">{article.excerpt}</p>}
      {article.publishedAt && <p className="mt-4 text-sm text-slate-500">Publié le {new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric" }).format(new Date(article.publishedAt))}</p>}
    </header>
    {article.coverImage && <img src={article.coverImage} alt="Illustration de couverture" className="mt-8 max-h-[520px] w-full rounded-xl object-cover" />}
    <div className="mt-8">{blocks.map((block, index) => <RenderBlock key={index} block={block} />)}</div>
    <footer className="mt-12 border-t border-slate-200 pt-7"><Link href="/carnet" className="font-semibold text-indigo-700 hover:underline">← Retour au Carnet</Link></footer>
  </article>;
}
export default function ArticlePage(props: Props) {
  return <main className="min-h-screen bg-stone-50 px-4 py-12 text-slate-900"><Suspense fallback={<div className="mx-auto max-w-3xl rounded-xl bg-white p-8 text-slate-600">Chargement de l’article…</div>}><Article {...props} /></Suspense></main>;
}
