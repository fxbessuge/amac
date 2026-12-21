"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

type Status = "PENDING" | "ACTIVE" | "REFUSED";
type Member = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: "ADMIN" | "MEMBER";
  status: Status;
  createdAt: string;
};
type ApiReply = { success?: boolean; message?: string; members?: Member[] };
const labels: Record<Status, string> = { PENDING: "En attente", ACTIVE: "Actif", REFUSED: "Refusé" };

export default function AdminUsersPage() {
  const [members, setMembers] = useState<Member[]>([]);
  const [pending, setPending] = useState(true);
  const [processing, setProcessing] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"ALL" | Status>("ALL");

  const refresh = useCallback(async () => {
    setPending(true);
    setError("");
    try {
      const res = await fetch("/api/admin/users", { cache: "no-store" });
      const data: ApiReply = await res.json().catch(() => ({}));
      if (!res.ok || !data.success || !Array.isArray(data.members)) {
        throw new Error(data.message || `Erreur HTTP ${res.status}`);
      }
      setMembers(data.members);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Impossible de charger les membres.");
    } finally { setPending(false); }
  }, []);

  useEffect(() => { void refresh(); }, [refresh]);

  const shown = useMemo(() => members.filter(member => {
    const matchesStatus = filter === "ALL" || member.status === filter;
    const text = [member.firstName, member.lastName, member.email].join(" ").toLocaleLowerCase("fr");
    return matchesStatus && text.includes(query.trim().toLocaleLowerCase("fr"));
  }), [members, query, filter]);

  async function setStatus(member: Member, status: "ACTIVE" | "REFUSED") {
    if (processing || member.status !== "PENDING") return;
    const action = status === "ACTIVE" ? "accepter" : "refuser";
    if (!window.confirm(`Voulez-vous ${action} l'inscription de ${member.firstName} ${member.lastName} ?`)) return;
    setProcessing(member.id);
    setError(""); setNotice("");
    try {
      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: member.id, status }),
      });
      const data: ApiReply = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) throw new Error(data.message || `Erreur HTTP ${res.status}`);
      setNotice(data.message || "Statut mis à jour.");
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Modification impossible.");
    } finally { setProcessing(null); }
  }

  async function deleteMember(member: Member) {
    if (processing || member.role !== "MEMBER") return;
    const fullName = `${member.firstName} ${member.lastName}`.trim();
    const answer = window.prompt(
      `Suppression définitive de ${fullName} (${member.email}).\nCette action est irréversible.\nTapez SUPPRIMER pour confirmer :`
    );
    if (answer !== "SUPPRIMER") return;
    setProcessing(member.id);
    setError(""); setNotice("");
    try {
      const res = await fetch("/api/admin/users", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: member.id, confirmation: "SUPPRIMER" }),
      });
      const data: ApiReply = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) throw new Error(data.message || `Erreur HTTP ${res.status}`);
      setNotice(data.message || "Adhérent supprimé.");
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Suppression impossible.");
    } finally { setProcessing(null); }
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 text-slate-900">
      <section className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-semibold text-blue-700">Administration AMAC</p>
            <h1 className="mt-2 text-3xl font-bold">Gestion des membres</h1>
            <p className="mt-2 text-slate-600">Consultez les adhérents, traitez les inscriptions et supprimez les comptes inutilisés.</p>
          </div>
          <button type="button" onClick={() => void refresh()} disabled={pending || Boolean(processing)}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 disabled:opacity-50">Actualiser</button>
        </div>
        {error && <p role="alert" className="mb-5 rounded-lg bg-red-50 p-4 text-red-800">{error}</p>}
        {notice && <p role="status" className="mb-5 rounded-lg bg-green-50 p-4 text-green-800">{notice}</p>}
        <div className="mb-6 grid gap-4 rounded-xl bg-white p-5 shadow-sm md:grid-cols-2">
          <label className="block text-sm font-medium">Rechercher par nom, prénom ou email
            <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Rechercher..."
              className="mt-2 block w-full rounded-lg border border-slate-300 p-3" />
          </label>
          <label className="block text-sm font-medium">Statut
            <select value={filter} onChange={e => setFilter(e.target.value as "ALL" | Status)}
              className="mt-2 block w-full rounded-lg border border-slate-300 bg-white p-3">
              <option value="ALL">Tous les statuts</option><option value="PENDING">En attente</option>
              <option value="ACTIVE">Actif</option><option value="REFUSED">Refusé</option>
            </select>
          </label>
        </div>
        <p className="mb-3 text-sm text-slate-600">{shown.length} membre(s) affiché(s)</p>
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full min-w-[800px] border-collapse text-left text-sm">
            <thead className="bg-slate-100 text-slate-700"><tr>
              <th className="p-4">Prénom</th><th className="p-4">Nom</th><th className="p-4">Email</th>
              <th className="p-4">Rôle</th><th className="p-4">Statut</th><th className="p-4">Actions</th>
            </tr></thead>
            <tbody>
              {pending ? <tr><td colSpan={6} className="p-8 text-center text-slate-600">Chargement...</td></tr>
              : shown.length === 0 ? <tr><td colSpan={6} className="p-8 text-center text-slate-600">Aucun membre trouvé.</td></tr>
              : shown.map(member => (
                <tr key={member.id} className="border-t border-slate-200">
                  <td className="p-4">{member.firstName}</td>
                  <td className="p-4">{member.lastName}</td>
                  <td className="p-4">{member.email}</td>
                  <td className="p-4">{member.role === "ADMIN" ? "Administrateur" : "Membre"}</td>
                  <td className="p-4"><span className={`rounded-full px-3 py-1 font-medium ${member.status === "ACTIVE" ? "bg-green-100 text-green-800" : member.status === "PENDING" ? "bg-amber-100 text-amber-800" : "bg-red-100 text-red-800"}`}>{labels[member.status]}</span></td>
                  <td className="p-4">
                    {member.role === "MEMBER" ? (
                      <div className="flex flex-wrap gap-2">
                        {member.status === "PENDING" && <>
                          <button type="button" disabled={Boolean(processing)} onClick={() => void setStatus(member, "ACTIVE")}
                            className="rounded bg-green-700 px-3 py-2 font-semibold text-white disabled:opacity-50">Valider</button>
                          <button type="button" disabled={Boolean(processing)} onClick={() => void setStatus(member, "REFUSED")}
                            className="rounded bg-amber-700 px-3 py-2 font-semibold text-white disabled:opacity-50">Refuser</button>
                        </>}
                        <button type="button" disabled={Boolean(processing)} onClick={() => void deleteMember(member)}
                          className="rounded border border-red-700 px-3 py-2 font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50">Supprimer</button>
                      </div>
                    ) : <span className="text-slate-500">Compte protégé</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
