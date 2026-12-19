import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/src/prisma/db";

function parseDate(value: unknown): Date | null {
  if (typeof value !== "string") return null;
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:\d{2})$/.test(value)) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

// L'agenda reste public.
export async function GET() {
  try {
    const events = await db.orm.public.Event.orderBy((e) => e.startDate.asc()).limit(100).all();
    return NextResponse.json({ success: true, events });
  } catch (error) {
    console.error("EVENTS GET ERROR:", error);
    return NextResponse.json({ success: false, message: "Impossible de récupérer les événements" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ success: false, message: "Connexion requise" }, { status: 401 });
  }
  if (session.user.role !== "ADMIN") {
    return NextResponse.json({ success: false, message: "Accès réservé aux administrateurs" }, { status: 403 });
  }
  // Confirme également le statut actuel du compte en base.
  const account = await db.orm.public.User.where({ id: session.user.id }).first();
  if (!account || account.role !== "ADMIN" || account.status !== "ACTIVE") {
    return NextResponse.json({ success: false, message: "Accès réservé aux administrateurs actifs" }, { status: 403 });
  }
  // Vérification d'origine pour les modifications depuis le navigateur.
  const origin = req.headers.get("origin");
  const accepted = process.env.NODE_ENV === "production"
    ? ["https://amacmire.com", "https://www.amacmire.com"]
    : ["http://localhost:3000", "http://127.0.0.1:3000"];
  if (!origin || !accepted.includes(origin)) {
    return NextResponse.json({ success: false, message: "Origine de la demande non autorisée" }, { status: 403 });
  }
  if (!(req.headers.get("content-type") ?? "").startsWith("application/json")) {
    return NextResponse.json({ success: false, message: "Format JSON requis" }, { status: 415 });
  }
  try {
    let body: unknown;
    try { body = await req.json(); }
    catch { return NextResponse.json({ success: false, message: "JSON invalide ou absent" }, { status: 400 }); }
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json({ success: false, message: "Données invalides" }, { status: 400 });
    }
    const data = body as Record<string, unknown>;
    const title = typeof data.title === "string" ? data.title.trim() : "";
    const description = typeof data.description === "string" ? data.description.trim() : "";
    const startDate = parseDate(data.startDate);
    const endDate = data.endDate === null || data.endDate === undefined || data.endDate === "" ? null : parseDate(data.endDate);
    if (!title || !description || title.length > 200 || description.length > 10000 || !startDate) {
      return NextResponse.json({ success: false, message: "Titre, description ou date invalide" }, { status: 400 });
    }
    if (data.endDate !== null && data.endDate !== undefined && data.endDate !== "" && !endDate) {
      return NextResponse.json({ success: false, message: "Date de fin invalide" }, { status: 400 });
    }
    if (endDate && endDate < startDate) {
      return NextResponse.json({ success: false, message: "La date de fin précède la date de début" }, { status: 400 });
    }
    const event = await db.orm.public.Event.create({ title, description, startDate, endDate });
    return NextResponse.json({ success: true, message: "Événement créé avec succès", event }, { status: 201 });
  } catch (error) {
    console.error("EVENTS POST ERROR:", error);
    return NextResponse.json({ success: false, message: "Erreur lors de la création de l'événement" }, { status: 500 });
  }
}
