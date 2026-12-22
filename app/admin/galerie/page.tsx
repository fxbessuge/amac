"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import Link from "next/link";
import GalerieImageEditor, { type EditorMode } from "@/src/components/GalerieImageEditor";

type Photo = {
  id: string;
  title: string;
  imageUrl: string;
  artistName: string | null;
  technique: string | null;
  description: string | null;
  isPublished: boolean;
};
type ApiReply = { success?: boolean; message?: string; photos?: Photo[]; imageUrl?: string };
const types = ["image/jpeg", "image/png", "image/webp"];
const techniques = ["Aquarelle", "Peinture à l'huile", "Acrylique", "Dessin", "Photographie", "Sculpture", "Autre"];
const editModes: { mode: EditorMode; label: string }[] = [
  { mode: "rogner", label: "✂️ Rogner" },
  { mode: "recadrer", label: "📐 Recadrer" },
  { mode: "pivoter", label: "🔄 Pivoter" },
  { mode: "redresser", label: "📏 Redresser" },
];

async function parseReply(res: Response): Promise<ApiReply> {
  const data: unknown = await res.json().catch(() => null);
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw new Error(`Réponse non JSON (HTTP ${res.status}).`);
  }
  return data as ApiReply;
}

export default function AdminGaleriePage() {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [phase, setPhase] = useState("");
  const [denied, setDenied] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [editId, setEditId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [artistName, setArtistName] = useState("");
  const [technique, setTechnique] = useState("");
  const [description, setDescription] = useState("");
  const [isPublished, setIsPublished] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [editor, setEditor] = useState<{ source: string; mode: EditorMode } | null>(null);
  const editorUrl = useRef<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLElement>(null);

  const loadPhotos = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/galerie?admin=1", { cache: "no-store" });
      const data = await parseReply(res);
      if (!res.ok || !data.success || !Array.isArray(data.photos)) {
        if (res.status === 401 || res.status === 403) setDenied(true);
        throw new Error(data.message || `Chargement impossible (HTTP ${res.status}).`);
      }
      setDenied(false);
      setPhotos(data.photos);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erreur de chargement.");
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { void loadPhotos(); }, [loadPhotos]);
  useEffect(() => {
    if (!file) { setPreview(""); return; }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  useEffect(() => () => {
    if (editorUrl.current) URL.revokeObjectURL(editorUrl.current);
  }, []);

  function closeEditor() {
    setEditor(null);
    if (editorUrl.current) URL.revokeObjectURL(editorUrl.current);
    editorUrl.current = null;
  }
  function reset() {
    setEditId(null); setTitle(""); setArtistName(""); setTechnique("");
    setDescription(""); setIsPublished(false); setFile(null); setImageUrl("");
    if (inputRef.current) inputRef.current.value = "";
    closeEditor();
  }
  function editPhoto(photo: Photo) {
    setError(""); setNotice(""); setEditId(photo.id);
    setTitle(photo.title); setArtistName(photo.artistName || "");
    setTechnique(photo.technique || ""); setDescription(photo.description || "");
    setImageUrl(photo.imageUrl); setIsPublished(photo.isPublished);
    setFile(null);
    closeEditor();
    if (inputRef.current) inputRef.current.value = "";
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }
  function chooseFile(e: ChangeEvent<HTMLInputElement>) {
    const picked = e.target.files?.[0] || null;
    setError(""); setNotice("");
    if (!picked) return;
    if (!types.includes(picked.type)) {
      e.target.value = ""; setError("Choisissez un JPG, PNG ou WebP."); return;
    }
    if (!picked.size || picked.size > 8 * 1024 * 1024) {
      e.target.value = ""; setError("La photographie doit faire moins de 8 Mo."); return;
    }
    setFile(picked);
  }
  function openEditor(mode: EditorMode) {
    if (busy || (!file && !imageUrl)) return;
    setError("");
    closeEditor();
    if (file) {
      const url = URL.createObjectURL(file);
      editorUrl.current = url;
      setEditor({ source: url, mode });
    } else {
      setEditor({ source: imageUrl, mode });
    }
  }
  function applyEdit(edited: File) {
    setFile(edited);
    if (inputRef.current) inputRef.current.value = "";
    closeEditor();
    setNotice("Photographie retouchée : cliquez sur Enregistrer pour sauvegarder.");
  }

  async function deleteDraft(photo: Photo) {
    if (busy || photo.isPublished) return;
    if (!window.confirm(`Supprimer définitivement le brouillon « ${photo.title} » ?`)) return;
    setBusy(true); setError(""); setNotice("");
    try {
      const res = await fetch(`/api/galerie/${encodeURIComponent(photo.id)}`, { method: "DELETE" });
      const data = await parseReply(res);
      if (!res.ok || !data.success) throw new Error(data.message || "Suppression impossible.");
      if (editId === photo.id) reset();
      setNotice("Brouillon supprimé.");
      await loadPhotos();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erreur de suppression.");
    } finally { setBusy(false); }
  }

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy || denied) return;
    setError(""); setNotice("");
    if (!file && !imageUrl) { setError("Sélectionnez une photographie."); return; }
    setBusy(true);
    try {
      let savedUrl = imageUrl;
      if (file) {
        setPhase("Téléchargement de l'image...");
        const form = new FormData(); form.append("image", file);
        const res = await fetch("/api/galerie/upload", { method: "POST", body: form });
        const data = await parseReply(res);
        if (!res.ok || !data.success || typeof data.imageUrl !== "string") {
          throw new Error(data.message || `Téléchargement impossible (HTTP ${res.status}).`);
        }
        savedUrl = data.imageUrl;
        setImageUrl(savedUrl); setFile(null);
        if (inputRef.current) inputRef.current.value = "";
      }
      setPhase(editId ? "Modification en cours..." : "Création en cours...");
      const res = await fetch(editId ? `/api/galerie/${encodeURIComponent(editId)}` : "/api/galerie", {
        method: editId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(), artistName: artistName.trim(), technique: technique.trim(),
          description: description.trim(), imageUrl: savedUrl, isPublished,
        }),
      });
      const data = await parseReply(res);
      if (!res.ok || !data.success) {
        throw new Error(data.message || `Enregistrement impossible (HTTP ${res.status}).`);
      }
      const wasEdit = Boolean(editId);
      reset();
      setNotice(wasEdit ? "Œuvre modifiée avec succès." : "Œuvre ajoutée avec succès.");
      await loadPhotos();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Une erreur est survenue.");
    } finally { setBusy(false); setPhase(""); }
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 text-slate-900">
      <div className="mx-auto max-w-6xl">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-semibold text-blue-700">Administration AMAC</p>
            <h1 className="mt-2 text-3xl font-bold">Gestion de la galerie officielle</h1>
            <p className="mt-2 text-slate-600">Ajoutez, modifiez et retouchez les œuvres de l'association.</p>
          </div>
          <Link href="/galerie" className="rounded-lg border border-slate-300 bg-white px-5 py-3">Voir la galerie publique</Link>
        </header>
        {error && <p role="alert" className="mb-5 rounded-lg bg-red-50 p-4 text-red-800">{error}</p>}
        {notice && <p role="status" className="mb-5 rounded-lg bg-green-50 p-4 text-green-800">{notice}</p>}
        {denied ? (
          <section className="rounded-xl bg-white p-6">
            <p className="font-semibold text-red-700">Accès réservé aux administrateurs actifs.</p>
            <Link href="/connexion" className="mt-3 inline-block text-blue-700 underline">Se connecter</Link>
          </section>
        ) : (
          <>
            <section ref={formRef} className="mb-10 scroll-mt-6 rounded-2xl bg-white p-6 shadow-sm md:p-8">
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-2xl font-bold">{editId ? "Modifier une œuvre" : "Ajouter une œuvre"}</h2>
                {editId && (
                  <button type="button" disabled={busy} onClick={() => { reset(); setError(""); }}
                    className="rounded-lg border border-slate-300 px-4 py-2 disabled:opacity-50">Annuler la modification</button>
                )}
              </div>
              <form onSubmit={submit} className="space-y-5">
                <div className="grid gap-5 md:grid-cols-2">
                  <div>
                    <label htmlFor="title" className="mb-2 block font-medium">Titre de l'œuvre *</label>
                    <input id="title" required maxLength={200} disabled={busy} value={title} onChange={e => setTitle(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-4 py-3" />
                  </div>
                  <div>
                    <label htmlFor="artist" className="mb-2 block font-medium">Artiste</label>
                    <input id="artist" maxLength={200} disabled={busy} value={artistName} onChange={e => setArtistName(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-4 py-3" />
                  </div>
                </div>
                <div>
                  <label htmlFor="technique" className="mb-2 block font-medium">Technique artistique</label>
                  <select id="technique" disabled={busy} value={technique} onChange={e => setTechnique(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3">
                    <option value="">Sélectionner une technique</option>
                    {technique && !techniques.includes(technique) && <option value={technique}>{technique}</option>}
                    {techniques.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label htmlFor="description" className="mb-2 block font-medium">Description</label>
                  <textarea id="description" disabled={busy} rows={4} maxLength={2000} value={description}
                    onChange={e => setDescription(e.target.value)} className="w-full rounded-lg border border-slate-300 px-4 py-3" />
                </div>
                <div>
                  <label htmlFor="image" className="mb-2 block font-medium">
                    {editId ? "Remplacer la photographie (facultatif)" : "Photographie de l'œuvre *"}
                  </label>
                  <input ref={inputRef} id="image" type="file" accept="image/jpeg,image/png,image/webp"
                    disabled={busy} required={!file && !imageUrl} onChange={chooseFile}
                    className="block w-full rounded-lg border border-slate-300 bg-slate-50 p-3 text-sm" />
                  <p className="mt-2 text-sm text-slate-600">JPG, PNG ou WebP, 8 Mo maximum.</p>
                  {file && <p className="mt-2 text-sm">Fichier sélectionné : {file.name}</p>}
                  {(preview || imageUrl) && (
                    <div className="mt-4 rounded-xl bg-slate-50 p-4">
                      <p className="mb-2 font-medium">{file ? "Aperçu de l'image à enregistrer" : "Photographie actuelle"}</p>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={preview || imageUrl} alt="Aperçu de l'œuvre" className="max-h-72 w-full bg-white object-contain" />
                      <div className="mt-4 flex flex-wrap gap-2">
                        {editModes.map(tool => (
                          <button key={tool.mode} type="button" disabled={busy} onClick={() => openEditor(tool.mode)}
                            className="rounded-lg border border-blue-600 px-3 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-50 disabled:opacity-50">
                            {tool.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
                <label className="flex items-center gap-3">
                  <input type="checkbox" disabled={busy} checked={isPublished} onChange={e => setIsPublished(e.target.checked)} className="h-5 w-5" />
                  <span>Œuvre publiée dans la galerie officielle</span>
                </label>
                <button type="submit" disabled={busy || loading || (!file && !imageUrl)}
                  className="rounded-lg bg-blue-700 px-6 py-3 font-semibold text-white disabled:opacity-50">
                  {phase || (editId ? "Enregistrer les modifications" : "Enregistrer l'œuvre")}
                </button>
              </form>
            </section>
            <section>
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-2xl font-bold">Œuvres enregistrées</h2>
                <button type="button" disabled={busy || loading} onClick={() => void loadPhotos()}
                  className="rounded-lg border border-slate-300 bg-white px-4 py-2 disabled:opacity-50">Actualiser</button>
              </div>
              {loading ? <p>Chargement des œuvres...</p> : photos.length === 0 ? (
                <p className="rounded-xl bg-white p-8 text-center text-slate-600">Aucune œuvre officielle enregistrée.</p>
              ) : (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {photos.map(photo => (
                    <article key={photo.id} className="overflow-hidden rounded-xl bg-white shadow-sm">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={photo.imageUrl} alt={photo.title} className="h-52 w-full bg-slate-100 object-contain" />
                      <div className="p-5">
                        <h3 className="text-lg font-bold">{photo.title}</h3>
                        <p className="mt-1 text-slate-600">{photo.artistName || "Artiste non renseigné"}</p>
                        {photo.technique && <p className="mt-2 text-sm text-blue-700">{photo.technique}</p>}
                        {photo.description && <p className="mt-2 whitespace-pre-wrap text-sm text-slate-600">{photo.description}</p>}
                        <span className={`mt-4 inline-block rounded-full px-3 py-1 text-xs font-semibold ${photo.isPublished ? "bg-green-100 text-green-800" : "bg-amber-100 text-amber-800"}`}>
                          {photo.isPublished ? "Publiée" : "Brouillon"}
                        </span>
                        <div className="mt-4">
                          <button type="button" disabled={busy} onClick={() => editPhoto(photo)}
                            className="rounded-lg border border-blue-600 px-4 py-2 font-semibold text-blue-700 hover:bg-blue-50 disabled:opacity-50">Modifier</button>
                            {!photo.isPublished && (
                              <button type="button" disabled={busy} onClick={() => void deleteDraft(photo)}
                                className="ml-2 rounded-lg border border-red-500 px-4 py-2 font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50">Supprimer le brouillon</button>
                            )}
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </div>
      {editor && (
        <GalerieImageEditor key={`${editor.mode}:${editor.source}`} source={editor.source} mode={editor.mode}
          onCancel={closeEditor} onApply={applyEdit} />
      )}
    </main>
  );
}
