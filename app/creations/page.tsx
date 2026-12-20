"use client";

import { useEffect, useMemo, useState } from "react";

type Creation = {
  id: string;
  title: string;
  imageUrl: string;
  description: string;
  technique: string;
  artistId: string;
  artistName: string;
  createdAt: string;
};

export default function CreationsPage() {
  const [creations, setCreations] = useState<Creation[]>([]);
  const [artist, setArtist] = useState("all");
  const [selected, setSelected] = useState<Creation | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const response = await fetch("/api/creations", {
          cache: "no-store",
          signal: controller.signal,
        });
        if (!response.headers.get("content-type")?.includes("application/json")) {
          throw new Error(`Réponse inattendue de l’API (HTTP ${response.status}).`);
        }
        const data = await response.json();
        if (!response.ok || !data.success) {
          throw new Error(data.message || `Erreur HTTP ${response.status}`);
        }
        setCreations(Array.isArray(data.creations) ? data.creations : []);
      } catch (err) {
        if (controller.signal.aborted) return;
        setError(err instanceof Error ? err.message : "Erreur de chargement.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    void load();
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!selected) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setSelected(null);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selected]);

  const artists = useMemo(() => {
    const unique = new Map<string, string>();
    creations.forEach((item) => unique.set(item.artistId, item.artistName));
    return Array.from(unique, ([id, name]) => ({ id, name }))
      .sort((a, b) => a.name.localeCompare(b.name, "fr"));
  }, [creations]);

  const visible = artist === "all"
    ? creations
    : creations.filter((item) => item.artistId === artist);

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 text-zinc-900">
      <header className="mb-8">
        <p className="text-sm font-semibold uppercase tracking-widest text-indigo-700">AMAC · Miré</p>
        <h1 className="mt-2 text-3xl font-bold sm:text-4xl">Créations de nos adhérents</h1>
        <p className="mt-3 max-w-3xl text-zinc-600">
          Découvrez les œuvres que les membres de l’Association Miréenne Artistique et Culturelle
          ont choisi de partager avec le public.
        </p>
      </header>

      <div className="mb-7 flex flex-wrap items-end justify-between gap-4 rounded-xl border border-zinc-200 bg-white p-4">
        <label className="block min-w-52 flex-1 max-w-sm text-sm font-medium">
          Filtrer par artiste
          <select
            className="mt-2 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2"
            value={artist}
            onChange={(event) => setArtist(event.target.value)}
          >
            <option value="all">Tous les artistes</option>
            {artists.map((item) => (
              <option key={item.id} value={item.id}>{item.name}</option>
            ))}
          </select>
        </label>
        <p className="text-sm text-zinc-600" aria-live="polite">
          {visible.length} œuvre{visible.length > 1 ? "s" : ""} publiée{visible.length > 1 ? "s" : ""}
        </p>
      </div>

      {loading && <p role="status">Chargement des créations…</p>}
      {error && <p role="alert" className="rounded-lg bg-red-50 p-4 text-red-800">{error}</p>}
      {!loading && !error && visible.length === 0 && (
        <p className="rounded-xl border border-dashed border-zinc-300 p-8 text-center text-zinc-600">
          Aucune création publiée pour le moment.
        </p>
      )}

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((item) => (
          <article key={item.id} className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm">
            <button
              type="button"
              className="block w-full bg-zinc-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-600"
              onClick={() => setSelected(item)}
              aria-label={`Agrandir : ${item.title}`}
            >
              <img src={item.imageUrl} alt={item.title} loading="lazy" className="h-64 w-full object-contain" />
            </button>
            <div className="p-5">
              <h2 className="text-lg font-semibold">{item.title}</h2>
              <p className="mt-1 text-sm font-medium text-indigo-800">{item.artistName}</p>
              {item.technique && <p className="mt-2 text-sm text-zinc-600">{item.technique}</p>}
              {item.description && <p className="mt-3 whitespace-pre-wrap text-sm text-zinc-700">{item.description}</p>}
              <button type="button" className="mt-4 rounded-lg border border-indigo-300 px-3 py-2 text-sm text-indigo-800 hover:bg-indigo-50" onClick={() => setSelected(item)}>
                Agrandir l’œuvre
              </button>
            </div>
          </article>
        ))}
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4" role="presentation" onClick={() => setSelected(null)}>
          <div className="max-h-full w-full max-w-5xl overflow-auto rounded-xl bg-white p-4 sm:p-6" role="dialog" aria-modal="true" aria-label={`Œuvre : ${selected.title}`} onClick={(event) => event.stopPropagation()}>
            <div className="mb-3 flex items-center justify-between gap-4">
              <div><h2 className="text-xl font-bold">{selected.title}</h2><p className="text-sm text-zinc-600">{selected.artistName}</p></div>
              <button type="button" autoFocus className="rounded-lg border px-4 py-2" onClick={() => setSelected(null)}>Fermer ✕</button>
            </div>
            <img src={selected.imageUrl} alt={selected.title} className="mx-auto max-h-[70vh] w-auto max-w-full object-contain" />
            {selected.technique && <p className="mt-3 text-sm text-zinc-600">Technique : {selected.technique}</p>}
            {selected.description && <p className="mt-2 whitespace-pre-wrap text-sm">{selected.description}</p>}
          </div>
        </div>
      )}
    </main>
  );
}
