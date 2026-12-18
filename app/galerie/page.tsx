"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";

type Oeuvre = {
  id: string;
  titre: string;
  artiste: string;
  categorie: string;
  image: string;
  description: string;
};

type PhotoApi = {
  id: string;
  title: string;
  imageUrl: string;
  artistName: string | null;
  technique: string | null;
  description: string | null;
};

type GalerieResponse = {
  success?: boolean;
  message?: string;
  photos?: PhotoApi[];
};

export default function GaleriePage() {
  const [oeuvres, setOeuvres] = useState<Oeuvre[]>([]);
  const [categorie, setCategorie] = useState("Toutes");
  const [selection, setSelection] = useState<Oeuvre | null>(null);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function chargerGalerie() {
      setChargement(true);
      setErreur("");
      try {
        const response = await fetch("/api/galerie", {
          cache: "no-store",
          signal: controller.signal,
        });
        const data: GalerieResponse = await response.json();
        if (!response.ok || !data.success || !Array.isArray(data.photos)) {
          throw new Error(data.message || "Impossible de charger la galerie.");
        }

        const resultat = data.photos
          .filter((photo) => typeof photo.imageUrl === "string" && photo.imageUrl.startsWith("/galerie/"))
          .map((photo) => ({
            id: photo.id,
            titre: photo.title,
            artiste: photo.artistName || "Artiste à renseigner",
            categorie: photo.technique || "Non précisée",
            image: photo.imageUrl,
            description: photo.description || "",
          }));

        setOeuvres(resultat);
      } catch (error) {
        if (controller.signal.aborted) return;
        setErreur(error instanceof Error ? error.message : "Erreur de chargement.");
      } finally {
        if (!controller.signal.aborted) setChargement(false);
      }
    }

    void chargerGalerie();
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!selection) return;
    const fermer = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelection(null);
    };
    window.addEventListener("keydown", fermer);
    return () => window.removeEventListener("keydown", fermer);
  }, [selection]);

  const categories = useMemo(
    () => ["Toutes", ...Array.from(new Set(oeuvres.map((oeuvre) => oeuvre.categorie)))],
    [oeuvres]
  );

  const oeuvresFiltrees = useMemo(
    () => categorie === "Toutes"
      ? oeuvres
      : oeuvres.filter((oeuvre) => oeuvre.categorie === categorie),
    [oeuvres, categorie]
  );

  return (
    <main className="min-h-screen bg-slate-50">
      {/* EN-TÊTE */}
      <section className="bg-white py-16 px-6 text-center">
        <div className="max-w-5xl mx-auto">
          <p className="text-blue-600 font-semibold mb-3">AMAC • Créations artistiques</p>
          <h1 className="text-4xl md:text-5xl font-bold text-slate-800 mb-6">Notre galerie</h1>
          <p className="text-lg text-slate-600 max-w-3xl mx-auto">
            Découvrez les talents et les créations artistiques des membres de
            l&apos;Association Miréenne Artistique et Culturelle.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-6 pt-12">
        {chargement ? (
          <p role="status" className="text-center text-slate-600 py-20">Chargement des œuvres...</p>
        ) : erreur ? (
          <p role="alert" className="text-center text-red-700 bg-red-50 rounded-xl p-6 mb-12">{erreur}</p>
        ) : (
          <>
            {/* FILTRES */}
            {oeuvres.length > 0 && (
              <div className="flex flex-wrap justify-center gap-3 mb-12">
                {categories.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setCategorie(item)}
                    aria-pressed={categorie === item}
                    className={`px-5 py-2 rounded-full font-medium transition-colors ${
                      categorie === item
                        ? "bg-blue-600 text-white"
                        : "bg-white text-slate-700 hover:bg-blue-50 border border-slate-200"
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            )}

            {/* GRILLE */}
            {oeuvresFiltrees.length === 0 ? (
              <div className="text-center py-20">
                <p className="text-slate-600">
                  {oeuvres.length === 0
                    ? "Aucune œuvre publiée pour le moment."
                    : "Aucune œuvre dans cette catégorie."}
                </p>
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8 pb-20">
                {oeuvresFiltrees.map((oeuvre) => (
                  <button
                    key={oeuvre.id}
                    type="button"
                    onClick={() => setSelection(oeuvre)}
                    className="bg-white rounded-2xl shadow-md overflow-hidden text-left hover:shadow-xl transition-shadow group"
                    aria-label={`Voir ${oeuvre.titre} en grand`}
                  >
                    <div className="relative h-72 bg-slate-100 overflow-hidden">
                      <Image
                        src={oeuvre.image}
                        alt={oeuvre.titre}
                        fill
                        unoptimized
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="object-contain group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                    <div className="p-6">
                      <span className="inline-block text-xs font-semibold text-blue-600 bg-blue-50 px-3 py-1 rounded-full mb-3">
                        {oeuvre.categorie}
                      </span>
                      <h2 className="text-xl font-bold text-slate-800 mb-2">{oeuvre.titre}</h2>
                      <p className="text-slate-600">{oeuvre.artiste}</p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </section>

      {/* FENÊTRE D'AGRANDISSEMENT */}
      {selection && (
        <div
          role="presentation"
          className="fixed inset-0 z-[100] bg-black/85 flex items-center justify-center p-4"
          onClick={() => setSelection(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={selection.titre}
            className="relative bg-white rounded-2xl w-full max-w-5xl p-5 md:p-8 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelection(null)}
              className="absolute top-4 right-4 z-10 bg-slate-100 hover:bg-slate-200 rounded-full w-10 h-10 text-slate-800 font-bold"
              aria-label="Fermer"
              autoFocus
            >
              ✕
            </button>
            <div className="relative h-[50vh] max-h-[600px] bg-slate-50 rounded-xl mt-8">
              <Image
                src={selection.image}
                alt={selection.titre}
                fill
                unoptimized
                sizes="(max-width: 1024px) 90vw, 900px"
                className="object-contain"
              />
            </div>
            <div className="mt-6 text-center">
              <h2 className="text-2xl font-bold text-slate-800">{selection.titre}</h2>
              <p className="text-slate-600 mt-2">{selection.artiste}</p>
              <p className="text-blue-600 font-medium mt-2">{selection.categorie}</p>
              {selection.description && (
                <p className="text-slate-500 mt-4 whitespace-pre-wrap">{selection.description}</p>
              )}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
