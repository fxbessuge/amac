import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/src/prisma/db";
import { unlink } from "node:fs/promises";
import { join } from "node:path";

type Context = { params: Promise<{ id: string }> };
const fail = (message: string, status: number) => NextResponse.json({ success: false, message }, { status });

async function authorized() {
  const session = await auth();
  if (!session?.user?.id) return false;
  const user = await db.orm.public.User.where({ id: session.user.id }).first();
  return user?.role === "ADMIN" && user.status === "ACTIVE";
}
function sameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  const allowed = new Set(["https://amacmire.com", "https://www.amacmire.com"]);
  if (process.env.NODE_ENV !== "production") {
    allowed.add("http://localhost:3000");
    allowed.add("http://127.0.0.1:3000");
  }
  return !!origin && allowed.has(origin);
}

export async function PATCH(request: Request, { params }: Context) {
  try {
    if (!(await authorized())) return fail("Accès réservé aux administrateurs actifs.", 403);
    if (!sameOrigin(request)) return fail("Origine non autorisée.", 403);
    if (!request.headers.get("content-type")?.includes("application/json")) return fail("Format JSON requis.", 415);
    const { id } = await params;
    if (!id || id.length > 200) return fail("Identifiant invalide.", 400);
    const original = await db.orm.public.Photo.where({ id, isOfficial: true }).first();
    if (!original) return fail("Œuvre officielle introuvable.", 404);
    const raw: unknown = await request.json().catch(() => null);
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return fail("Données JSON invalides.", 400);
    const data = raw as Record<string, unknown>;
    const permitted = ["title", "artistName", "technique", "description", "imageUrl", "isPublished"];
    if (Object.keys(data).some(key => !permitted.includes(key))) return fail("Un champ non autorisé a été transmis.", 400);
    if (typeof data.title !== "string" || !data.title.trim() || data.title.length > 200) return fail("Le titre est obligatoire (200 caractères maximum).", 400);
    if (typeof data.imageUrl !== "string" || !/^\/galerie\/[A-Za-z0-9_-]+\.(jpg|jpeg|png|webp)$/i.test(data.imageUrl)) return fail("Chemin d'image invalide.", 400);
    for (const field of ["artistName", "technique", "description"] as const) {
      const value = data[field];
      if (value !== null && (typeof value !== "string" || value.length > 2000)) return fail(`Le champ ${field} est invalide.`, 400);
    }
    if (typeof data.isPublished !== "boolean") return fail("Statut de publication invalide.", 400);
    const updated = await db.orm.public.Photo.where({ id, isOfficial: true }).update({
      title: data.title.trim(), imageUrl: data.imageUrl,
      artistName: typeof data.artistName === "string" ? data.artistName.trim() || null : null,
      technique: typeof data.technique === "string" ? data.technique.trim() || null : null,
      description: typeof data.description === "string" ? data.description.trim() || null : null,
      isPublished: data.isPublished,
    });
    if (!updated) return fail("Œuvre introuvable pendant la mise à jour.", 404);
    return NextResponse.json({ success: true, message: "Œuvre modifiée avec succès.", photo: {
      id: updated.id, title: updated.title, imageUrl: updated.imageUrl,
      artistName: updated.artistName, technique: updated.technique,
      description: updated.description, isPublished: updated.isPublished,
    }});
  } catch (error) { console.error("GALERIE PATCH ERROR", error); return fail("Erreur serveur pendant la modification.", 500); }
}

export async function DELETE(request: Request, { params }: Context) {
  try {
    if (!(await authorized())) return fail("Accès réservé aux administrateurs actifs.", 403);
    if (!sameOrigin(request)) return fail("Origine non autorisée.", 403);
    const { id } = await params;
    if (!id || id.length > 200) return fail("Identifiant invalide.", 400);
    const photo = await db.orm.public.Photo.where({ id, isOfficial: true, isPublished: false }).first();
    if (!photo) return fail("Brouillon introuvable ou déjà publié.", 404);
    await db.orm.public.Photo.where({ id, isOfficial: true, isPublished: false }).deleteAll();
    // Ne retirer le fichier que s'il n'est plus référencé par une autre œuvre.
    if (/^\/galerie\/[A-Za-z0-9_-]+\.(jpg|jpeg|png|webp)$/i.test(photo.imageUrl)) {
      const references = await db.orm.public.Photo.where({ imageUrl: photo.imageUrl }).all();
      if (references.length === 0) {
        const name = photo.imageUrl.split("/").pop();
        if (name) {
          try { await unlink(join(process.cwd(), "public", "galerie", name)); }
          catch (error) { console.warn("Image supprimée en base, fichier à nettoyer manuellement :", name, error); }
        }
      }
    }
    return NextResponse.json({ success: true, message: "Brouillon supprimé." });
  } catch (error) { console.error("GALERIE DELETE ERROR", error); return fail("Erreur serveur pendant la suppression.", 500); }
}
