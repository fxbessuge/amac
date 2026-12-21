import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/src/prisma/db";

function response(message: string, status: number) {
  return NextResponse.json({ success: false, message }, { status });
}

async function checkAdmin() {
  const session = await auth();
  const id = session?.user?.id;
  if (!id) return { id: null, allowed: false, authenticated: false };
  const user = await db.orm.public.User.where({ id }).first();
  return {
    id,
    authenticated: true,
    allowed: user?.role === "ADMIN" && user?.status === "ACTIVE",
  };
}

function isAllowedOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  const allowed = new Set(["https://amacmire.com", "https://www.amacmire.com"]);
  if (process.env.NODE_ENV !== "production") {
    allowed.add("http://localhost:3000");
    allowed.add("http://127.0.0.1:3000");
  }
  return allowed.has(origin);
}

export async function GET() {
  try {
    const access = await checkAdmin();
    if (!access.authenticated) return response("Connexion nécessaire.", 401);
    if (!access.allowed) return response("Accès administrateur requis.", 403);

    const users = await db.orm.public.User.all();
    const members = users
      .map(({ id, firstName, lastName, email, role, status, createdAt }) => ({
        id, firstName, lastName, email, role, status, createdAt,
      }))
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    return NextResponse.json({ success: true, members }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("ADMIN USERS GET", error);
    return response("Impossible de charger les adhérents.", 500);
  }
}

export async function PATCH(request: Request) {
  try {
    const access = await checkAdmin();
    if (!access.authenticated) return response("Connexion nécessaire.", 401);
    if (!access.allowed) return response("Accès administrateur requis.", 403);
    if (!isAllowedOrigin(request)) return response("Origine non autorisée.", 403);
    if (!(request.headers.get("content-type") ?? "").startsWith("application/json")) return response("Format invalide.", 415);
    const body: unknown = await request.json().catch(() => null);
    if (!body || typeof body !== "object" || Array.isArray(body)) return response("Requête invalide.", 400);
    const { id, status } = body as { id?: unknown; status?: unknown };
    if (typeof id !== "string" || id.length > 120 || id.length === 0) return response("Identifiant invalide.", 400);
    if (status !== "ACTIVE" && status !== "REFUSED") return response("Statut invalide.", 400);

    const member = await db.orm.public.User.where({ id }).first();
    if (!member || member.role !== "MEMBER") return response("Adhérent introuvable.", 404);
    if (member.status !== "PENDING") return response("Seules les demandes en attente peuvent être traitées.", 409);

    await db.orm.public.User.where({ id, status: "PENDING", role: "MEMBER" }).update({ status });
    return NextResponse.json({ success: true, message: status === "ACTIVE" ? "Adhérent accepté." : "Inscription refusée." });
  } catch (error) {
    console.error("ADMIN USERS PATCH", error);
    return response("Impossible de modifier le statut.", 500);
  }
}

export async function DELETE(request: Request) {
  try {
    const access = await checkAdmin();
    if (!access.authenticated) return response("Connexion nécessaire.", 401);
    if (!access.allowed) return response("Accès administrateur requis.", 403);
    if (!isAllowedOrigin(request)) return response("Origine non autorisée.", 403);
    if (!(request.headers.get("content-type") ?? "").startsWith("application/json")) return response("Format invalide.", 415);

    const body: unknown = await request.json().catch(() => null);
    if (!body || typeof body !== "object" || Array.isArray(body)) return response("Requête invalide.", 400);
    const { id, confirmation } = body as { id?: unknown; confirmation?: unknown };
    if (typeof id !== "string" || !id || id.length > 120) return response("Identifiant invalide.", 400);
    if (confirmation !== "SUPPRIMER") return response("Confirmation manquante.", 400);
    if (id === access.id) return response("Impossible de supprimer votre propre compte.", 403);

    const member = await db.orm.public.User.where({ id }).first();
    if (!member || member.role !== "MEMBER") return response("Adhérent introuvable ou protégé.", 404);

    // Ne jamais effacer implicitement les œuvres d'un artiste.
    const ownedPhoto = await db.orm.public.Photo.where({ userId: id }).first();
    if (ownedPhoto) {
      return response("Suppression refusée : cet adhérent possède des œuvres. Traitez-les d'abord pour éviter toute perte.", 409);
    }

    await db.orm.public.User.where({ id, role: "MEMBER" }).delete();
    return NextResponse.json({ success: true, message: "Adhérent supprimé définitivement." });
  } catch (error) {
    console.error("ADMIN USERS DELETE", error);
    return response("Impossible de supprimer cet adhérent.", 500);
  }
}
