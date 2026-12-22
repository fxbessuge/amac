"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import GalerieImageEditor from "@/src/components/GalerieImageEditor";

type Mode = "rogner" | "recadrer" | "pivoter" | "redresser";
type Photo = { id: string; title: string; description: string | null; technique: string | null; imageUrl: string; isPublished: boolean };
const blank = { title: "", description: "", technique: "", imageUrl: "", isPublished: false };
export default function MesCreations() {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const cameraRef = useRef<HTMLInputElement>(null);
  const galleryRef = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState({ ...blank });
  const [editing, setEditing] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [mode, setMode] = useState<Mode | null>(null);
  const [source, setSource] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  useEffect(() => {
    if (!file) { setPreview(""); return; }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/membre/creations", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Chargement impossible");
      setPhotos(data.photos || []); setError("");
    } catch (e) { setError(e instanceof Error ? e.message : "Erreur de chargement"); }
  }, []);
  useEffect(() => { void load(); }, [load]);
  function chooseImage(next: File | null) {
    if (!next) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(next.type)) {
      setError("Format non pris en charge. Utilise une photo JPG, PNG ou WebP."); return;
    }
    if (next.size === 0 || next.size > 8 * 1024 * 1024) {
      setError("La photographie doit faire 8 Mo maximum."); return;
    }
    setError(""); setMessage(""); setFile(next);
    setMode(null); setSource("");
  }
  function reset() { setEditing(null); setFile(null); setForm({ ...blank }); setMode(null); setSource(""); }
  function edit(photo: Photo) {
    setEditing(photo.id); setFile(null); setMode(null);
    setForm({ title: photo.title, description: photo.description || "", technique: photo.technique || "", imageUrl: photo.imageUrl, isPublished: photo.isPublished });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function openEditor(next: Mode) {
    const image = preview || form.imageUrl;
    if (!image) { setError("Sélectionne d’abord une photographie."); return; }
    setError(""); setSource(image); setMode(next);
  }
  function applyEdit(edited: File) {
    setFile(edited); setMode(null); setSource("");
    setMessage("Retouche appliquée. Enregistre l’œuvre pour la conserver.");
  }
  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setError(""); setMessage("");
    try {
      let imageUrl = form.imageUrl;
      if (file) {
        const fd = new FormData(); fd.append("image", file);
        const res = await fetch("/api/membre/creations/upload", { method: "POST", body: fd });
        const data = await res.json(); if (!res.ok) throw new Error(data.message || "Erreur image");
        imageUrl = data.imageUrl;
      }
      if (!imageUrl) throw new Error("Sélectionne une photographie.");
      const res = await fetch("/api/membre/creations", { method: editing ? "PATCH" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...form, imageUrl, ...(editing ? { id: editing } : {}) }) });
      const data = await res.json(); if (!res.ok) throw new Error(data.message || "Enregistrement impossible");
      setMessage(editing ? "Œuvre modifiée." : "Œuvre ajoutée."); reset(); await load();
    } catch (e) { setError(e instanceof Error ? e.message : "Erreur inconnue"); }
    finally { setBusy(false); }
  }
  async function remove(photo: Photo) {
    if (!window.confirm(`Supprimer « ${photo.title} » ?`)) return;
    setBusy(true); setError("");
    try {
      const res = await fetch("/api/membre/creations", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: photo.id }) });
      const data = await res.json(); if (!res.ok) throw new Error(data.message || "Suppression impossible");
      if (editing === photo.id) reset(); await load(); setMessage("Œuvre supprimée.");
    } catch (e) { setError(e instanceof Error ? e.message : "Erreur inconnue"); }
    finally { setBusy(false); }
  }
  const input = "w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-zinc-900";
  const button = "rounded-lg bg-indigo-700 px-4 py-2 text-white disabled:opacity-50";
  return <main className="mx-auto max-w-5xl px-4 py-10 text-zinc-900">
    <h1 className="text-3xl font-bold">Mes créations</h1>
    <p className="mt-2 text-zinc-600">Gérez vos œuvres personnelles, indépendamment de la galerie officielle AMAC.</p>
    {error && <p role="alert" className="my-4 rounded bg-red-100 p-3 text-red-800">{error}</p>}
    {message && <p role="status" className="my-4 rounded bg-green-100 p-3 text-green-800">{message}</p>}
    <form onSubmit={save} className="my-8 grid gap-4 rounded-xl border bg-white p-5 shadow-sm">
      <h2 className="text-xl font-semibold">{editing ? "Modifier une œuvre" : "Ajouter une œuvre"}</h2>
      <label>Titre <input required maxLength={160} className={input} value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} /></label>
      <label>Technique <input maxLength={100} className={input} value={form.technique} onChange={e => setForm({ ...form, technique: e.target.value })} /></label>
      <label>Description <textarea maxLength={2000} rows={3} className={input} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} /></label>
      <div>
        <p className="font-medium">Photographie (JPG, PNG ou WebP, 8 Mo maximum)</p>
        <div className="mt-2 flex flex-wrap gap-3">
          <button type="button" disabled={busy} onClick={() => cameraRef.current?.click()} className="rounded-lg bg-indigo-700 px-4 py-3 font-semibold text-white disabled:opacity-50">📷 Prendre une photo</button>
          <button type="button" disabled={busy} onClick={() => galleryRef.current?.click()} className="rounded-lg border border-indigo-300 bg-white px-4 py-3 font-semibold text-indigo-800 disabled:opacity-50">🖼️ Choisir une photo</button>
        </div>
        <input ref={cameraRef} type="file" accept="image/jpeg,image/png,image/webp" capture="environment" aria-label="Prendre une photo avec l'appareil photo" className="sr-only" onChange={e => { chooseImage(e.target.files?.[0] || null); e.target.value = ""; }} />
        <input ref={galleryRef} type="file" accept="image/jpeg,image/png,image/webp" aria-label="Choisir une photo existante" className="sr-only" onChange={e => { chooseImage(e.target.files?.[0] || null); e.target.value = ""; }} />
      </div>
      {(preview || form.imageUrl) && <img src={preview || form.imageUrl} alt="Aperçu de l’œuvre" className="max-h-64 w-auto rounded object-contain" />}
      {file && <p className="text-sm text-zinc-600">Image sélectionnée : {file.name}</p>}
      <div className="flex flex-wrap gap-2" aria-label="Retouches photographiques">
        {([["rogner", "✂️ Rogner"], ["recadrer", "📐 Recadrer"], ["pivoter", "🔄 Pivoter"], ["redresser", "📏 Redresser"]] as const).map(([key, label]) =>
          <button key={key} type="button" disabled={busy || !(preview || form.imageUrl)} onClick={() => openEditor(key)} className="rounded-lg border border-indigo-300 bg-indigo-50 px-3 py-2 text-sm text-indigo-900 disabled:opacity-40">{label}</button>
        )}
      </div>
      {mode && source && <div className="rounded-xl border border-indigo-200 p-3"><GalerieImageEditor mode={mode} source={source} onCancel={() => { setMode(null); setSource(""); }} onApply={applyEdit} /></div>}
      <label className="flex items-center gap-2"><input type="checkbox" checked={form.isPublished} onChange={e => setForm({ ...form, isPublished: e.target.checked })} /> Publier l’œuvre (visible dans une future galerie publique des membres)</label>
      <div className="flex flex-wrap gap-3"><button className={button} disabled={busy}>{busy ? "En cours…" : editing ? "Enregistrer les modifications" : "Ajouter l’œuvre"}</button><button type="button" className="rounded-lg border px-4 py-2" onClick={reset}>Réinitialiser</button></div>
    </form>
    <div className="flex items-center justify-between gap-4"><h2 className="text-2xl font-semibold">Mes œuvres ({photos.length})</h2><button type="button" onClick={() => void load()} className="rounded-lg border px-3 py-2">Actualiser</button></div>
    <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{photos.map(photo => <article key={photo.id} className="overflow-hidden rounded-xl border bg-white shadow-sm"><img src={photo.imageUrl} alt={photo.title} className="h-56 w-full object-contain bg-zinc-100" /><div className="p-4"><h3 className="font-semibold">{photo.title}</h3><p className="text-sm text-zinc-600">{photo.technique || "Technique non précisée"} · {photo.isPublished ? "Publiée" : "Masquée"}</p><p className="mt-2 whitespace-pre-wrap text-sm">{photo.description}</p><div className="mt-4 flex gap-2"><button type="button" disabled={busy} onClick={() => edit(photo)} className="rounded border px-3 py-2">Modifier</button><button type="button" disabled={busy} onClick={() => void remove(photo)} className="rounded border border-red-400 px-3 py-2 text-red-700">Supprimer</button></div></div></article>)}</div>
    {!photos.length && !error && <p className="mt-6 text-zinc-600">Vous n’avez pas encore ajouté d’œuvre.</p>}
  </main>;
}
