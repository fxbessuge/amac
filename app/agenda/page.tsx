"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

type EventItem = {
  id: string;
  title: string;
  description: string;
  startDate: string;
  endDate: string | null;
  createdAt: string;
};

type EventsResponse = {
  success: boolean;
  events?: EventItem[];
  message?: string;
};

function formatDate(value: string | null): string {
  if (!value) return "Non précisée";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Date indisponible";
  }

  return new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "full",
    timeStyle: "short",
    timeZone: "Europe/Paris",
  }).format(date);
}

export default function AgendaPage() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ==========================================
  // CHARGEMENT DES EVENEMENTS
  // ==========================================

  const loadEvents = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/events", {
        cache: "no-store",
        signal,
      });

      if (!response.ok) {
        throw new Error(`Erreur HTTP ${response.status}`);
      }

      const data: EventsResponse = await response.json();

      if (!data.success || !Array.isArray(data.events)) {
        throw new Error(
          data.message || "Réponse invalide de l'API"
        );
      }

      const sortedEvents = [...data.events].sort(
        (a, b) =>
          new Date(a.startDate).getTime() -
          new Date(b.startDate).getTime()
      );

      if (signal?.aborted) return;

      setEvents(sortedEvents);
    } catch (err) {
      if (signal?.aborted) return;

      console.error("AGENDA ERROR:", err);

      setError(
        "Impossible de charger les événements pour le moment."
      );
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    void loadEvents(controller.signal);

    return () => controller.abort();
  }, [loadEvents]);

  return (
    <main className="min-h-screen bg-white text-slate-800">

      {/* ==========================================
          EN-TETE
      ========================================== */}

      <section className="bg-gradient-to-r from-blue-50 via-white to-pink-50 py-16">
        <div className="max-w-6xl mx-auto px-6 text-center">

          <Image
            src="/logo-amac.png"
            alt="Logo de l'AMAC"
            width={200}
            height={200}
            className="mx-auto mb-8"
          />

          <h1 className="text-4xl md:text-5xl font-bold mb-6">
            Agenda de l'AMAC
          </h1>

          <p className="text-xl text-slate-600 max-w-3xl mx-auto">
            Retrouvez les ateliers, les rencontres artistiques
            et les événements culturels de notre association.
          </p>

          <div className="w-24 h-1 bg-pink-500 mx-auto mt-8 rounded-full" />
        </div>
      </section>

      {/* ==========================================
          PRESENTATION
      ========================================== */}

      <section className="py-16">
        <div className="max-w-5xl mx-auto px-6 text-center">

          <h2 className="text-3xl font-bold mb-6">
            Nos rendez-vous artistiques
          </h2>

          <p className="text-lg text-slate-600 leading-relaxed">
            L'Association Miréenne Artistique et Culturelle
            organise ses activités autour de la création,
            du partage et de la découverte artistique.
          </p>

          <p className="text-lg text-slate-600 leading-relaxed mt-4">
            Retrouvez ici les rendez-vous réguliers de
            l'association ainsi que les événements
            annoncés par l'AMAC.
          </p>

        </div>
      </section>

      {/* ==========================================
          ATELIER AQUARELLE
      ========================================== */}

      <section className="bg-slate-50 py-20">
        <div className="max-w-6xl mx-auto px-6">

          <h2 className="text-3xl font-bold mb-10">
            Nos rendez-vous réguliers
          </h2>

          <div className="bg-white rounded-3xl shadow-md overflow-hidden">

            <div className="grid md:grid-cols-3">

              <div className="bg-gradient-to-br from-blue-100 via-pink-100 to-purple-100 p-10 flex flex-col items-center justify-center text-center">

                <span className="text-7xl mb-6" aria-hidden="true">
                  🎨
                </span>

                <h3 className="text-2xl font-bold">
                  Atelier Aquarelle
                </h3>

                <span className="mt-5 bg-green-100 text-green-700 px-4 py-2 rounded-full text-sm font-semibold">
                  Activité régulière
                </span>
              </div>

              <div className="md:col-span-2 p-8 md:p-12">

                <h3 className="text-2xl font-bold mb-6">
                  Le rendez-vous des passionnés d'aquarelle
                </h3>

                <p className="text-lg text-slate-600 mb-8">
                  Chaque semaine, les membres de l'AMAC
                  se retrouvent pour pratiquer l'aquarelle,
                  échanger autour de leurs créations
                  et partager leur passion artistique.
                </p>

                <div className="grid sm:grid-cols-2 gap-6 mb-8">

                  <div>
                    <h4 className="font-semibold mb-1">
                      📅 Jour
                    </h4>
                    <p className="text-slate-600">
                      Tous les lundis
                    </p>
                  </div>

                  <div>
                    <h4 className="font-semibold mb-1">
                      🕒 Horaires
                    </h4>
                    <p className="text-slate-600">
                      De 19h30 à 21h30
                    </p>
                  </div>

                  <div className="sm:col-span-2">
                    <h4 className="font-semibold mb-1">
                      📍 Lieu
                    </h4>
                    <p className="text-slate-600">
                      Salle de la Boule de Fort
                    </p>
                  </div>

                </div>

                <Link
                  href="/inscription"
                  className="inline-block bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-semibold transition"
                >
                  Rejoindre l'atelier
                </Link>

              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ==========================================
          EVENEMENTS DYNAMIQUES
      ========================================== */}

      <section className="py-20">
        <div className="max-w-6xl mx-auto px-6">

          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-12">

            <div>
              <h2 className="text-3xl font-bold mb-3">
                Événements de l'association
              </h2>

              <p className="text-slate-600">
                Retrouvez les événements enregistrés
                dans l'agenda de l'AMAC.
              </p>
            </div>

            <button
              type="button"
              onClick={() => void loadEvents()}
              disabled={loading}
              className="self-start bg-blue-100 hover:bg-blue-200 text-blue-700 px-5 py-2 rounded-xl font-semibold transition disabled:opacity-50"
            >
              {loading ? "Chargement..." : "Actualiser"}
            </button>

          </div>

          {/* CHARGEMENT */}

          {loading && (
            <div
              role="status"
              className="bg-slate-50 rounded-2xl p-12 text-center"
            >
              <p className="text-lg text-slate-600">
                Chargement des événements...
              </p>
            </div>
          )}

          {/* ERREUR */}

          {!loading && error && (
            <div
              role="alert"
              className="bg-red-50 border border-red-200 text-red-700 rounded-2xl p-8 text-center"
            >
              <p>{error}</p>

              <button
                type="button"
                onClick={() => void loadEvents()}
                className="mt-5 bg-red-100 hover:bg-red-200 px-5 py-2 rounded-lg font-medium"
              >
                Réessayer
              </button>
            </div>
          )}

          {/* AUCUN EVENEMENT */}

          {!loading && !error && events.length === 0 && (
            <div className="bg-slate-50 border border-slate-200 rounded-3xl p-10 md:p-16 text-center">

              <div className="text-6xl mb-6" aria-hidden="true">
                📅
              </div>

              <h3 className="text-2xl font-bold mb-4">
                Aucun événement annoncé pour le moment
              </h3>

              <p className="text-lg text-slate-600 max-w-2xl mx-auto">
                Revenez prochainement pour découvrir
                les expositions, les rencontres artistiques
                et les manifestations culturelles de l'AMAC.
              </p>

            </div>
          )}

          {/* LISTE DES EVENEMENTS */}

          {!loading && !error && events.length > 0 && (
            <div className="grid md:grid-cols-2 gap-8">

              {events.map((event) => (
                <article
                  key={event.id}
                  className="bg-white border border-slate-200 rounded-3xl shadow-sm overflow-hidden hover:shadow-md transition"
                >

                  <div className="h-3 bg-gradient-to-r from-blue-400 via-pink-500 to-purple-500" />

                  <div className="p-8">

                    <div className="flex items-center gap-3 mb-6">
                      <span className="text-3xl" aria-hidden="true">
                        📅
                      </span>

                      <span className="bg-blue-100 text-blue-700 px-4 py-2 rounded-full text-sm font-semibold">
                        Événement AMAC
                      </span>
                    </div>

                    <h3 className="text-2xl font-bold mb-5">
                      {event.title}
                    </h3>

                    <p className="text-slate-600 leading-relaxed whitespace-pre-line mb-8">
                      {event.description}
                    </p>

                    <div className="border-t border-slate-200 pt-6 space-y-5">

                      <div>
                        <p className="font-semibold mb-1">
                          🕒 Début
                        </p>

                        <p className="text-slate-600">
                          {formatDate(event.startDate)}
                        </p>
                      </div>

                      {event.endDate && (
                        <div>
                          <p className="font-semibold mb-1">
                            🏁 Fin
                          </p>

                          <p className="text-slate-600">
                            {formatDate(event.endDate)}
                          </p>
                        </div>
                      )}

                    </div>

                  </div>
                </article>
              ))}

            </div>
          )}

        </div>
      </section>

      {/* ==========================================
          PROJETS D'EXPOSITIONS
      ========================================== */}

      <section className="bg-gradient-to-br from-pink-50 to-purple-50 py-20">

        <div className="max-w-6xl mx-auto px-6">

          <div className="grid md:grid-cols-2 gap-12 items-center">

            <div>
              <span className="inline-block bg-pink-100 text-pink-700 px-4 py-2 rounded-full text-sm font-semibold mb-6">
                Notre ambition
              </span>

              <h2 className="text-3xl font-bold mb-6">
                Expositions artistiques
              </h2>

              <p className="text-lg text-slate-600 mb-6 leading-relaxed">
                L'une des ambitions de l'AMAC est
                d'organiser des expositions annuelles
                pour faire découvrir au public les talents
                et les créations de ses membres.
              </p>

              <p className="text-lg text-slate-600 mb-8 leading-relaxed">
                Nous souhaitons notamment valoriser
                ces réalisations dans des lieux prestigieux,
                comme le château de Vaux.
              </p>

              <p className="text-slate-600 italic">
                Les dates des futures expositions seront
                annoncées dans cet agenda lorsqu'elles
                auront été définies.
              </p>
            </div>

            <div className="bg-white rounded-3xl shadow-lg p-10 md:p-12 text-center">

              <div className="text-7xl mb-8" aria-hidden="true">
                🖼️
              </div>

              <h3 className="text-2xl font-bold mb-5">
                Mettre les talents en lumière
              </h3>

              <p className="text-slate-600 leading-relaxed">
                Offrir aux artistes de l'AMAC
                l'occasion de partager leurs œuvres,
                de rencontrer le public
                et de faire rayonner la création artistique.
              </p>

            </div>

          </div>
        </div>
      </section>

      {/* ==========================================
          REJOINDRE L'ASSOCIATION
      ========================================== */}

      <section className="bg-blue-700 text-white py-20">

        <div className="max-w-4xl mx-auto px-6 text-center">

          <h2 className="text-3xl md:text-4xl font-bold mb-6">
            Participez à la vie de l'AMAC
          </h2>

          <p className="text-xl text-blue-100 mb-10">
            Rejoignez l'association pour partager
            votre passion artistique et participer
            à ses activités.
          </p>

          <div className="flex flex-wrap justify-center gap-4">

            <Link
                           href="/association"
              className="border border-white px-8 py-3 rounded-xl font-semibold"
            >
              Découvrir l'association
            </Link>
          </div>

        </div>
      </section>

    </main>
  );
}
