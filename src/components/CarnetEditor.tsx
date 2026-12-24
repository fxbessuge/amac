"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { Block } from "@/src/lib/carnet";

type Article = {
  title: string; slug: string; excerpt: string | null; category: string | null;
  coverImage: string | null; content: Block[]; isPublished: boolean;
};
type Kind = Block["type"];
const kinds: { type: Kind; label: string; icon: string }[] = [
  { type: "paragraph", label: "Paragraphe", icon: "✍️" },
  { type: "heading", label: "Titre de section", icon: "🔠" },
  { type: "list", label: "Liste", icon: "☷" },
  { type: "tip", label: "Conseil pratique", icon: "💡" },
  { type: "image", label: "Photographie", icon: "🖼️" },
  { type: "video", label: "Vidéo YouTube", icon: "🎬" },
];
function slugFromTitle(title: string): string {
  return title.normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase().replace(/œ/g, "oe").replace(/æ/g, "ae")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "")
    .slice(0, 180).replace(/-+$/g, "");
}
const initial = (): Article => ({ title: "", slug: "", excerpt: "", category: "", coverImage: null,
  content: [{ type: "paragraph", text: "" }], isPublished: false });
const field = "w-full rounded-xl border border-stone-300 bg-white px-4 py-3 text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100";
const smallButton = "rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm text-slate-700 hover:bg-stone-100 disabled:opacity-30";

export default function CarnetEditor({ id }: { id?: string }) {
  const router = useRouter();
  const [form, setForm] = useState<Article>(initial);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(Boolean(id));
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [preview, setPreview] = useState(false);
  const [insertAt, setInsertAt] = useState<number | null>(null);
  const [dirty, setDirty] = useState(false);
  const editorRefs = useRef<(HTMLTextAreaElement | null)[]>([]);

  useEffect(() => {
    if (!id) return;
    let active = true;
    (async () => {
      try {
        const response = await fetch(`/api/admin/carnet/${encodeURIComponent(id)}`, { cache: "no-store" });
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || "Chargement impossible.");
        if (active) setForm({ ...data.article, content: Array.isArray(data.article.content) ? data.article.content : [] });
      } catch (e) { if (active) setError(e instanceof Error ? e.message : "Erreur de chargement."); }
      finally { if (active) setLoading(false); }
    })();
    return () => { active = false; };
  }, [id]);

  function change(patch: Partial<Article>) { setForm(current => ({ ...current, ...patch })); setDirty(true); }
  function updateBlock(index: number, patch: Partial<Block>) {
    setForm(current => ({ ...current, content: current.content.map((block, i) => i === index ? { ...block, ...patch } : block) }));
    setDirty(true);
  }
  function insertBlock(index: number, type: Kind) {
    setForm(current => ({ ...current, content: [
      ...current.content.slice(0, index), { type, text: "" }, ...current.content.slice(index),
    ] }));
    setInsertAt(null); setDirty(true);
    if (type !== "image") window.setTimeout(() => editorRefs.current[index]?.focus(), 0);
  }
  function removeBlock(index: number) {
    setForm(current => ({ ...current, content: current.content.filter((_, i) => i !== index) })); setDirty(true);
  }
  function moveBlock(index: number, direction: -1 | 1) {
    setForm(current => {
      const target = index + direction;
      if (target < 0 || target >= current.content.length) return current;
      const content = [...current.content];
      [content[index], content[target]] = [content[target], content[index]];
      return { ...current, content };
    }); setDirty(true);
  }
  async function upload(file: File): Promise<string> {
    if (!file.size || file.size > 8 * 1024 * 1024 || !["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      throw new Error("Choisis une image JPG, PNG ou WebP de 8 Mo maximum.");
    }
    const body = new FormData(); body.append("image", file);
    const response = await fetch("/api/admin/carnet/upload", { method: "POST", body });
    const data = await response.json();
    if (!response.ok || typeof data.imageUrl !== "string") throw new Error(data.message || "Envoi impossible.");
    return data.imageUrl;
  }
  async function addImage(file: File | undefined, index: number | "cover") {
    if (!file || busy) return;
    setBusy(true); setError("");
    try {
      const url = await upload(file);
      if (index === "cover") change({ coverImage: url });
      else updateBlock(index, { text: url });
      setNotice("Image ajoutée. Pense à enregistrer l'article.");
    } catch (e) { setError(e instanceof Error ? e.message : "Erreur image."); }
    finally { setBusy(false); }
  }
  const save = useCallback(async (publish: boolean) => {
    if (busy || loading) return;
    if (!form.title.trim() || !form.slug.trim()) { setError("Le titre et l'adresse de l'article sont obligatoires."); return; }
    setBusy(true); setError(""); setNotice("");
    try {
      const response = await fetch(id ? `/api/admin/carnet/${encodeURIComponent(id)}` : "/api/admin/carnet", {
        method: id ? "PATCH" : "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, isPublished: publish }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Enregistrement impossible.");
      setDirty(false);
      router.push("/admin/carnet"); router.refresh();
    } catch (e) { setError(e instanceof Error ? e.message : "Erreur d'enregistrement."); }
    finally { setBusy(false); }
  }, [busy, loading, form, id, router]);

  function showBlock(block: Block, index: number) {
    if (block.type === "heading") return <h2 key={index} className="mt-8 text-2xl font-bold">{block.text}</h2>;
    if (block.type === "paragraph") return <p key={index} className="mt-4 whitespace-pre-wrap leading-8">{block.text}</p>;
    if (block.type === "tip") return <aside key={index} className="mt-5 rounded-xl border-l-4 border-amber-500 bg-amber-50 p-5"><strong>💡 Conseil</strong><p className="mt-2 whitespace-pre-wrap">{block.text}</p></aside>;
    if (block.type === "list") return <ul key={index} className="mt-4 list-disc space-y-2 pl-7">{block.text.split("\n").filter(Boolean).map((line, i) => <li key={i}>{line}</li>)}</ul>;
    if (block.type === "image") return block.text ? <img key={index} src={block.text} alt="Illustration" className="my-6 max-h-96 w-full rounded-xl object-contain" /> : null;
    if (block.type === "video") return <div key={index} className="my-5 rounded-xl bg-indigo-50 p-4 text-indigo-900">🎬 Vidéo YouTube : {block.text || "Lien à renseigner"}</div>;
    return null;
  }

  return <main className="min-h-screen bg-stone-50 px-4 py-8 text-slate-900 sm:px-6">
    <div className="mx-auto max-w-5xl">
      <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
        <div><a href="/admin/carnet" className="text-sm font-medium text-indigo-700 hover:underline">← Retour aux articles</a><h1 className="mt-2 text-3xl font-bold">{id ? "Modifier un article" : "Créer un article"}</h1></div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={smallButton} onClick={() => setPreview(value => !value)}>{preview ? "✏️ Éditer" : "👁️ Aperçu"}</button>
          <button type="button" disabled={busy || loading} className={smallButton} onClick={() => void save(false)}>💾 Enregistrer en brouillon</button>
          <button type="button" disabled={busy || loading} className="rounded-lg bg-indigo-700 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-800 disabled:opacity-50" onClick={() => void save(true)}>🌍 Publier</button>
        </div>
      </div>
      {dirty && <p className="mb-3 text-sm text-amber-800">Modifications non enregistrées</p>}
      {error && <p role="alert" className="mb-5 rounded-xl bg-red-100 p-4 text-red-800">{error}</p>}
      {notice && <p role="status" className="mb-5 rounded-xl bg-emerald-100 p-4 text-emerald-900">{notice}</p>}
      {loading ? <p>Chargement de l'article…</p> : preview ?
        <article className="rounded-2xl bg-white px-6 py-10 shadow-sm sm:px-12">
          <p className="text-sm font-bold uppercase tracking-wider text-indigo-700">{form.category || "Arts et culture"}</p>
          <h2 className="mt-3 text-4xl font-bold">{form.title || "Sans titre"}</h2>
          {form.excerpt && <p className="mt-4 text-lg text-slate-600">{form.excerpt}</p>}
          {form.coverImage && <img src={form.coverImage} alt="Couverture" className="mt-7 max-h-96 w-full rounded-xl object-cover" />}
          {form.content.map(showBlock)}
        </article> :
        <div className="space-y-6">
          <section className="grid gap-4 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-8">
            <label className="text-sm font-semibold">Titre de l'article<input className={`${field} mt-2 text-xl font-semibold`} maxLength={180} value={form.title} onChange={e => { const title = e.target.value; change(id ? { title } : { title, slug: slugFromTitle(title) }); }} placeholder="Un titre qui donne envie de lire…" /></label>
            <label className="text-sm font-semibold">Adresse de l'article<input className={`${field} mt-2 font-normal`} maxLength={180} value={form.slug} readOnly aria-readonly="true" placeholder="Générée automatiquement depuis le titre" /></label>
            <p className="-mt-2 text-xs text-slate-500">Adresse générée automatiquement. Pour un article existant, elle reste inchangée afin de préserver ses liens.</p>
            <div className="grid gap-4 sm:grid-cols-2"><label className="text-sm font-semibold">Catégorie<input className={`${field} mt-2 font-normal`} maxLength={100} value={form.category || ""} onChange={e => change({ category: e.target.value })} placeholder="Matériel, technique, découverte…" /></label>
              <label className="text-sm font-semibold">Image de couverture<input type="file" className={`${field} mt-2 text-sm font-normal`} accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={e => { void addImage(e.target.files?.[0], "cover"); e.target.value = ""; }} /></label></div>
            {form.coverImage && <img src={form.coverImage} alt="Couverture" className="max-h-52 rounded-xl object-contain" />}
            <label className="text-sm font-semibold">Résumé<textarea className={`${field} mt-2 font-normal`} maxLength={600} rows={3} value={form.excerpt || ""} onChange={e => change({ excerpt: e.target.value })} placeholder="Quelques lignes pour présenter l'article…" /></label>
          </section>
          <section className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm sm:p-8">
            <h2 className="mb-2 text-xl font-bold">Corps de l'article</h2><p className="mb-6 text-sm text-slate-500">Écris ton article et utilise les boutons + pour insérer une photo, une vidéo ou un conseil à l'endroit souhaité.</p>
            {form.content.map((block, index) => <div key={index} className="group relative mb-3 rounded-xl border border-transparent p-2 hover:border-stone-200 focus-within:border-indigo-200">
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <span className="mr-auto text-xs font-semibold uppercase tracking-wider text-slate-500">{kinds.find(k => k.type === block.type)?.label}</span>
                <button type="button" className={smallButton} disabled={index === 0} onClick={() => moveBlock(index, -1)} aria-label="Monter le bloc">↑</button>
                <button type="button" className={smallButton} disabled={index === form.content.length - 1} onClick={() => moveBlock(index, 1)} aria-label="Descendre le bloc">↓</button>
                <button type="button" className={`${smallButton} text-red-700`} onClick={() => removeBlock(index)}>Supprimer</button>
              </div>
              {block.type === "image" ? <div className="space-y-3"><input aria-label="Insérer une photographie" type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={e => { void addImage(e.target.files?.[0], index); e.target.value = ""; }} />{block.text && <img src={block.text} alt="Image du bloc" className="max-h-80 rounded-lg object-contain" />}</div> :
                <textarea ref={node => { editorRefs.current[index] = node; }} aria-label={`Bloc ${index + 1}`} rows={block.type === "video" ? 2 : block.type === "heading" ? 2 : 5} className={`${field} resize-y ${block.type === "heading" ? "text-xl font-bold" : ""} ${block.type === "tip" ? "border-amber-300 bg-amber-50" : ""}`} value={block.text} onChange={e => updateBlock(index, { text: e.target.value })} placeholder={block.type === "video" ? "https://www.youtube.com/watch?v=…" : block.type === "list" ? "Un élément par ligne…" : block.type === "tip" ? "Ton conseil pratique…" : "Commence à écrire…"} />}
              <div className="relative mt-3"><button type="button" className="rounded-full border border-indigo-200 px-3 py-1 text-sm font-bold text-indigo-700 hover:bg-indigo-50" aria-expanded={insertAt === index + 1} onClick={() => setInsertAt(insertAt === index + 1 ? null : index + 1)}>+ Ajouter ici</button>
                {insertAt === index + 1 && <div className="mt-2 grid grid-cols-2 gap-2 rounded-xl border border-indigo-100 bg-indigo-50 p-3 sm:grid-cols-3">{kinds.map(k => <button key={k.type} type="button" className="rounded-lg bg-white px-3 py-3 text-left text-sm hover:bg-indigo-100" onClick={() => insertBlock(index + 1, k.type)}>{k.icon} {k.label}</button>)}</div>}
              </div>
            </div>)}
            {form.content.length === 0 && <button type="button" className="rounded-lg bg-indigo-50 px-4 py-3 text-indigo-700" onClick={() => insertBlock(0, "paragraph")}>+ Commencer un article</button>}
          </section>
          <div className="flex flex-wrap justify-end gap-3 pb-10"><button type="button" disabled={busy} className={smallButton} onClick={() => void save(false)}>💾 Enregistrer en brouillon</button><button type="button" disabled={busy} className="rounded-lg bg-indigo-700 px-5 py-3 font-semibold text-white disabled:opacity-50" onClick={() => void save(true)}>🌍 Publier l'article</button></div>
        </div>}
    </div>
  </main>;
}
