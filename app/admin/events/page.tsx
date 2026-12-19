"use client";

import { useCallback, useEffect, useState, type ChangeEvent, type FormEvent } from "react";

type EventItem = { id: string; title: string; description: string; startDate: string; endDate: string | null; createdAt: string };
type EventForm = { title: string; description: string; startDate: string; endDate: string };
const initialForm: EventForm = { title: "", description: "", startDate: "", endDate: "" };

function toIsoDate(value: string): string | null {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}
function formatDate(value: string | null): string {
  if (!value) return "Non renseignée";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Date invalide" : new Intl.DateTimeFormat("fr-FR", { dateStyle: "full", timeStyle: "short", timeZone: "Europe/Paris" }).format(date);
}

export default function AdminEventsPage() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [form, setForm] = useState<EventForm>(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadEvents = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const response = await fetch("/api/events", { cache: "no-store" });
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.message || "Erreur de chargement");
      setEvents(Array.isArray(data.events) ? data.events : []);
    } catch (err) {
      console.error("LOAD EVENTS ERROR:", err);
      setError("Impossible de charger les événements.");
    } finally { setLoading(false); }
  }, []);
  useEffect(() => { void loadEvents(); }, [loadEvents]);

  function handleChange(e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    const { name, value } = e.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  }
  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setMessage(""); setError("");
    const title = form.title.trim();
    const description = form.description.trim();
    if (!title || !description || !form.startDate) { setError("Veuillez renseigner tous les champs obligatoires."); return; }
    const startDate = toIsoDate(form.startDate);
    const endDate = form.endDate ? toIsoDate(form.endDate) : null;
    if (!startDate) { setError("La date de début est invalide."); return; }
    if (form.endDate && !endDate) { setError("La date de fin est invalide."); return; }
    if (endDate && new Date(endDate) < new Date(startDate)) { setError("La date de fin doit être postérieure à la date de début."); return; }
    setSaving(true);
    try {
      const response = await fetch("/api/events", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description, startDate, endDate }),
      });
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.message || "Impossible de créer l'événement.");
      setMessage("Événement créé avec succès !"); setForm(initialForm);
      await loadEvents();
    } catch (err) {
      console.error("CREATE EVENT ERROR:", err);
      setError(err instanceof Error ? err.message : "Une erreur est survenue.");
    } finally { setSaving(false); }
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <section className="bg-gradient-to-r from-blue-50 via-white to-pink-50 py-12">
        <div className="max-w-6xl mx-auto px-6">
          <span className="inline-block bg-blue-100 text-blue-700 px-4 py-2 rounded-full text-sm font-semibold mb-5">Administration AMAC</span>
          <h1 className="text-3xl md:text-4xl font-bold text-slate-800 mb-4">Gestion des événements</h1>
          <p className="text-lg text-slate-600">Créez et consultez les événements, expositions et rendez-vous culturels de l'Association Miréenne Artistique et Culturelle.</p>
        </div>
      </section>
      <div className="max-w-6xl mx-auto px-6 py-12 space-y-12">
        <section className="bg-white rounded-2xl shadow-sm p-6 md:p-10">
          <div className="mb-8"><h2 className="text-2xl font-bold text-slate-800 mb-3">Ajouter un événement</h2><p className="text-slate-600">Renseignez les informations qui seront enregistrées dans l'agenda de l'AMAC.</p></div>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div><label htmlFor="title" className="block font-medium text-slate-700 mb-2">Titre de l'événement *</label><input id="title" name="title" type="text" required maxLength={200} value={form.title} onChange={handleChange} placeholder="Exposition artistique AMAC" className="w-full border border-slate-300 rounded-xl px-4 py-3 text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500" /></div>
            <div><label htmlFor="description" className="block font-medium text-slate-700 mb-2">Description *</label><textarea id="description" name="description" required rows={5} maxLength={10000} value={form.description} onChange={handleChange} placeholder="Présentez cet événement..." className="w-full border border-slate-300 rounded-xl px-4 py-3 text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500" /></div>
            <div className="grid md:grid-cols-2 gap-6">
              <div><label htmlFor="startDate" className="block font-medium text-slate-700 mb-2">Date et heure de début *</label><input id="startDate" name="startDate" type="datetime-local" required value={form.startDate} onChange={handleChange} className="w-full border border-slate-300 rounded-xl px-4 py-3 text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500" /></div>
              <div><label htmlFor="endDate" className="block font-medium text-slate-700 mb-2">Date et heure de fin</label><input id="endDate" name="endDate" type="datetime-local" value={form.endDate} onChange={handleChange} className="w-full border border-slate-300 rounded-xl px-4 py-3 text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500" /></div>
            </div>
            {message && <div role="status" className="bg-green-50 border border-green-200 text-green-700 rounded-xl p-4">{message}</div>}
            {error && <div role="alert" className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4">{error}</div>}
            <div className="flex flex-wrap gap-4">
              <button type="submit" disabled={saving} className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-8 py-3 rounded-xl font-semibold transition">{saving ? "Enregistrement..." : "Créer l'événement"}</button>
              <button type="button" onClick={() => { setForm(initialForm); setMessage(""); setError(""); }} className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-8 py-3 rounded-xl font-semibold transition">Réinitialiser</button>
            </div>
          </form>
        </section>
        <section className="bg-white rounded-2xl shadow-sm p-6 md:p-10">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-8"><div><h2 className="text-2xl font-bold text-slate-800">Événements enregistrés</h2><p className="text-slate-600 mt-2">Liste des événements présents dans PostgreSQL.</p></div><button type="button" onClick={() => void loadEvents()} disabled={loading} className="bg-slate-100 hover:bg-slate-200 px-5 py-2 rounded-xl font-medium text-slate-700 disabled:opacity-50">Actualiser</button></div>
          {loading ? <p className="text-slate-500">Chargement des événements...</p> : events.length === 0 ? (
            <div className="bg-slate-50 rounded-xl p-10 text-center"><div className="text-5xl mb-5">📅</div><h3 className="text-xl font-semibold text-slate-800 mb-3">Aucun événement enregistré</h3><p className="text-slate-600">Utilisez le formulaire ci-dessus pour créer votre premier événement.</p></div>
          ) : <div className="space-y-5">{events.map((event) => <article key={event.id} className="border border-slate-200 rounded-2xl p-6 hover:shadow-sm transition"><div className="flex flex-col md:flex-row md:justify-between gap-6"><div className="flex-1"><h3 className="text-xl font-bold text-slate-800 mb-3">{event.title}</h3><p className="text-slate-600 whitespace-pre-line mb-5">{event.description}</p><div className="space-y-2 text-sm text-slate-600"><p><strong>Début :</strong> {formatDate(event.startDate)}</p><p><strong>Fin :</strong> {formatDate(event.endDate)}</p></div></div><div className="flex items-start"><span className="bg-green-100 text-green-700 px-4 py-2 rounded-full text-sm font-semibold">Enregistré</span></div></div></article>)}</div>}
        </section>
      </div>
    </main>
  );
}
