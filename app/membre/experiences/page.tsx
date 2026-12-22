"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import GalerieImageEditor from "@/src/components/GalerieImageEditor";

type Mode = "rogner" | "recadrer" | "pivoter" | "redresser";
type Experience = { id: string; title: string; content: string; category: string | null; experienceDate: string | null; imageUrls: string[]; isPublished: boolean };
type Form = { title: string; content: string; category: string; experienceDate: string; imageUrls: string[]; isPublished: boolean };
const empty = (): Form => ({ title: "", content: "", category: "", experienceDate: "", imageUrls: [], isPublished: false });
const input = "mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-zinc-900";
export default function MesExperiences() {
  const [items, setItems] = useState<Experience[]>([]);
  const cameraRef = useRef<HTMLInputElement>(null);
  const galleryRef = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState<Form>(empty);
  const [editing, setEditing] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [mode, setMode] = useState<Mode | null>(null);
  const [source, setSource] = useState("");
  const [imageIndex, setImageIndex] = useState(0);
  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/membre/experiences", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Chargement impossible.");
      setItems(data.experiences || []); setError("");
    } catch (e) { setError(e instanceof Error ? e.message : "Erreur de chargement."); }
  }, []);
  useEffect(() => { void load(); }, [load]);
  function reset() { setForm(empty()); setEditing(null); setMode(null); setSource(""); }
  function edit(item: Experience) {
    setEditing(item.id);
    setForm({ title: item.title, content: item.content, category: item.category || "", experienceDate: item.experienceDate ? item.experienceDate.slice(0, 10) : "", imageUrls: [...item.imageUrls], isPublished: item.isPublished });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  async function upload(file: File) {
    if (file.size > 8 * 1024 * 1024 || !["image/jpeg", "image/png", "image/webp"].includes(file.type)) throw new Error("Chaque image doit être JPG, PNG ou WebP (8 Mo maximum).");
    const fd = new FormData(); fd.append("image", file);
    const res = await fetch("/api/membre/experiences/upload", { method: "POST", body: fd });
    const data = await res.json(); if (!res.ok) throw new Error(data.message || "Téléversement impossible.");
    return data.imageUrl as string;
  }
  async function addImages(files: FileList | null) {
    if (!files?.length) return;
    if (form.imageUrls.length + files.length > 10) { setError("Maximum 10 photographies par expérience."); return; }
    setBusy(true); setError("");
    try {
      const urls: string[] = [];
      for (const file of Array.from(files)) urls.push(await upload(file));
      setForm(previous => ({ ...previous, imageUrls: [...previous.imageUrls, ...urls] }));
      setMessage("Photographies ajoutées. Pense à enregistrer l'expérience.");
    } catch (e) { setError(e instanceof Error ? e.message : "Erreur image."); }
    finally { setBusy(false); }
  }
  async function applyEdit(file: File) {
    setMode(null); setSource(""); setBusy(true); setError("");
    try {
      const url = await upload(file);
      setForm(previous => ({ ...previous, imageUrls: previous.imageUrls.map((value, index) => index === imageIndex ? url : value) }));
      setMessage("Retouche appliquée. Enregistre l'expérience.");
    } catch (e) { setError(e instanceof Error ? e.message : "Erreur de retouche."); }
    finally { setBusy(false); }
  }
  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(""); setMessage("");
    try {
      const res = await fetch("/api/membre/experiences", { method: editing ? "PATCH" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...form, ...(editing ? { id: editing } : {}) }) });
      const data = await res.json(); if (!res.ok) throw new Error(data.message || "Enregistrement impossible.");
      setMessage(editing ? "Expérience modifiée." : "Expérience ajoutée."); reset(); await load();
    } catch (e) { setError(e instanceof Error ? e.message : "Erreur inconnue."); }
    finally { setBusy(false); }
  }
  async function remove(item: Experience) {
    if (!window.confirm(`Supprimer « ${item.title} » ?`)) return;
    setBusy(true); setError("");
    try {
      const res = await fetch("/api/membre/experiences", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: item.id }) });
      const data = await res.json(); if (!res.ok) throw new Error(data.message || "Suppression impossible.");
      if (editing === item.id) reset(); await load(); setMessage("Expérience supprimée.");
    } catch (e) { setError(e instanceof Error ? e.message : "Erreur inconnue."); }
    finally { setBusy(false); }
  }
  return <main className="mx-auto max-w-5xl px-4 py-10 text-zinc-900">
    <Link href="/membre" className="text-indigo-700 underline">← Tableau de bord</Link>
    <h1 className="mt-4 text-3xl font-bold">Mes expériences artistiques</h1>
    <p className="mt-2 text-zinc-600">Racontez vos expositions, stages, visites et rencontres artistiques.</p>
    {error && <p role="alert" className="my-4 rounded bg-red-100 p-3 text-red-800">{error}</p>}
    {message && <p role="status" className="my-4 rounded bg-green-100 p-3 text-green-800">{message}</p>}
    <form onSubmit={save} className="my-8 grid gap-4 rounded-xl border bg-white p-5 shadow-sm">
      <h2 className="text-xl font-semibold">{editing ? "Modifier l'expérience" : "Ajouter une expérience"}</h2>
      <label>Titre <input required maxLength={160} className={input} value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} /></label>
      <label>Catégorie <select className={input} value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}><option value="">Non précisée</option>{["Exposition", "Stage", "Visite", "Rencontre", "Atelier", "Autre"].map(x => <option key={x}>{x}</option>)}</select></label>
      <label>Date de l'expérience <input type="date" className={input} value={form.experienceDate} onChange={e => setForm({ ...form, experienceDate: e.target.value })} /></label>
      <label>Votre récit <textarea required maxLength={10000} rows={8} className={input} value={form.content} onChange={e => setForm({ ...form, content: e.target.value })} /></label>
        <div>
          <p className="font-medium">Photographies (10 maximum, JPG/PNG/WebP, 8 Mo chacune)</p>
          <div className="mt-2 flex flex-wrap gap-3">
            <button type="button" disabled={busy || form.imageUrls.length >= 10} onClick={() => cameraRef.current?.click()} className="rounded-lg bg-indigo-700 px-4 py-3 font-semibold text-white disabled:opacity-50">📷 Prendre une photo</button>
            <button type="button" disabled={busy || form.imageUrls.length >= 10} onClick={() => galleryRef.current?.click()} className="rounded-lg border border-indigo-300 bg-white px-4 py-3 font-semibold text-indigo-800 disabled:opacity-50">🖼️ Choisir des photos</button>
          </div>
          <input ref={cameraRef} type="file" accept="image/jpeg,image/png,image/webp" capture="environment" aria-label="Prendre une photo" className="sr-only" onChange={e => { void addImages(e.target.files); e.target.value = ""; }} />
          <input ref={galleryRef} type="file" multiple accept="image/jpeg,image/png,image/webp" aria-label="Choisir des photos existantes" className="sr-only" onChange={e => { void addImages(e.target.files); e.target.value = ""; }} />
        </div>
      <div className="grid gap-4 sm:grid-cols-2">{form.imageUrls.map((url, index) => <div key={`${url}-${index}`} className="rounded-lg border p-2"><img src={url} alt={`Photographie ${index + 1}`} className="h-44 w-full object-contain bg-zinc-100" /><div className="mt-2 flex flex-wrap gap-2"><button type="button" disabled={busy} className="rounded border px-2 py-1 text-sm" onClick={() => setForm({ ...form, imageUrls: form.imageUrls.filter((_, i) => i !== index) })}>Retirer</button>{(["rogner", "recadrer", "pivoter", "redresser"] as Mode[]).map(next => <button key={next} type="button" disabled={busy} className="rounded border border-indigo-300 px-2 py-1 text-sm" onClick={() => { setImageIndex(index); setSource(url); setMode(next); }}>{next}</button>)}</div></div>)}</div>
      {mode && source && <GalerieImageEditor mode={mode} source={source} onCancel={() => { setMode(null); setSource(""); }} onApply={file => { void applyEdit(file); }} />}
      <label className="flex items-center gap-2"><input type="checkbox" checked={form.isPublished} onChange={e => setForm({ ...form, isPublished: e.target.checked })} /> Publier cette expérience</label>
      <div className="flex flex-wrap gap-3"><button disabled={busy} className="rounded-lg bg-indigo-700 px-4 py-2 text-white disabled:opacity-50">{busy ? "En cours…" : editing ? "Enregistrer les modifications" : "Ajouter l'expérience"}</button><button type="button" onClick={reset} className="rounded-lg border px-4 py-2">Réinitialiser</button></div>
    </form>
    <div className="flex items-center justify-between gap-3"><h2 className="text-2xl font-semibold">Mes récits ({items.length})</h2><button type="button" onClick={() => void load()} className="rounded border px-3 py-2">Actualiser</button></div>
    <div className="mt-5 grid gap-5 sm:grid-cols-2">{items.map(item => <article key={item.id} className="overflow-hidden rounded-xl border bg-white shadow-sm">{item.imageUrls[0] && <img src={item.imageUrls[0]} alt={item.title} className="h-56 w-full bg-zinc-100 object-contain" />}<div className="p-4"><h3 className="text-lg font-semibold">{item.title}</h3><p className="text-sm text-zinc-600">{item.category || "Sans catégorie"} · {item.isPublished ? "Publiée" : "Masquée"}</p><p className="mt-2 line-clamp-5 whitespace-pre-wrap text-sm">{item.content}</p><div className="mt-4 flex gap-2"><button type="button" disabled={busy} onClick={() => edit(item)} className="rounded border px-3 py-2">Modifier</button><button type="button" disabled={busy} onClick={() => void remove(item)} className="rounded border border-red-400 px-3 py-2 text-red-700">Supprimer</button></div></div></article>)}</div>
    {!items.length && !error && <p className="mt-6 text-zinc-600">Vous n'avez pas encore ajouté d'expérience.</p>}
  </main>;
}
