import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/src/prisma/db";

const fail = (message: string, status: number) => NextResponse.json({ success: false, message }, { status });
async function memberId() {
  const session = await auth();
  if (!session?.user?.id) return null;
  const user = await db.orm.public.User.where({ id: session.user.id }).first();
  return user?.status === "ACTIVE" && (user.role === "MEMBER" || user.role === "ADMIN") ? user.id : null;
}
function sameOrigin(req: Request) {
  const origin = req.headers.get("origin");
  const allowed = new Set(["https://amacmire.com", "https://www.amacmire.com"]);
  if (process.env.NODE_ENV !== "production") { allowed.add("http://localhost:3000"); allowed.add("http://127.0.0.1:3000"); }
  return !!origin && allowed.has(origin);
}
function fields(data: Record<string, unknown>) {
  const title = typeof data.title === "string" ? data.title.trim() : "";
  const description = typeof data.description === "string" ? data.description.trim() : "";
  const technique = typeof data.technique === "string" ? data.technique.trim() : "";
  const imageUrl = typeof data.imageUrl === "string" ? data.imageUrl : "";
  if (!title || title.length > 160 || description.length > 2000 || technique.length > 100 || !/^\/galerie\/[a-f0-9-]{36}\.webp$/.test(imageUrl)) return null;
  return { title, description, technique, imageUrl, isPublished: data.isPublished === true };
}
export async function GET() {
  try {
    const id = await memberId(); if (!id) return fail("Connexion membre actif nécessaire.", 403);
    const all = await db.orm.public.Photo.where({ userId: id, isOfficial: false }).all();
    const photos = all.map(({ id, title, description, technique, imageUrl, isPublished, createdAt }) => ({ id, title, description, technique, imageUrl, isPublished, createdAt }));
    return NextResponse.json({ success: true, photos }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) { console.error("MEMBER PHOTOS GET", e); return fail("Chargement impossible.", 500); }
}
export async function POST(req: Request) {
  try {
    const id = await memberId(); if (!id) return fail("Connexion membre actif nécessaire.", 403);
    if (!sameOrigin(req)) return fail("Origine non autorisée.", 403);
    if (!(req.headers.get("content-type") || "").startsWith("application/json")) return fail("Format invalide.", 415);
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object" || Array.isArray(body)) return fail("Données invalides.", 400);
    const values = fields(body); if (!values) return fail("Champs invalides ou image manquante.", 400);
    const photo = await db.orm.public.Photo.create({ ...values, userId: id, isOfficial: false });
    return NextResponse.json({ success: true, photo: { id: photo.id } }, { status: 201 });
  } catch (e) { console.error("MEMBER PHOTOS POST", e); return fail("Création impossible.", 500); }
}
export async function PATCH(req: Request) {
  try {
    const userId = await memberId(); if (!userId) return fail("Connexion membre actif nécessaire.", 403);
    if (!sameOrigin(req)) return fail("Origine non autorisée.", 403);
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object" || Array.isArray(body)) return fail("Données invalides.", 400);
    const { id } = body as { id?: unknown };
    if (typeof id !== "string" || id.length > 120) return fail("Identifiant invalide.", 400);
    const photo = await db.orm.public.Photo.where({ id, userId, isOfficial: false }).first();
    if (!photo) return fail("Œuvre introuvable.", 404);
    const values = fields(body); if (!values) return fail("Champs invalides.", 400);
    await db.orm.public.Photo.where({ id, userId, isOfficial: false }).update(values);
    return NextResponse.json({ success: true });
  } catch (e) { console.error("MEMBER PHOTOS PATCH", e); return fail("Modification impossible.", 500); }
}
export async function DELETE(req: Request) {
  try {
    const userId = await memberId(); if (!userId) return fail("Connexion membre actif nécessaire.", 403);
    if (!sameOrigin(req)) return fail("Origine non autorisée.", 403);
    const body = await req.json().catch(() => null);
    const id = body?.id;
    if (typeof id !== "string" || id.length > 120) return fail("Identifiant invalide.", 400);
    const photo = await db.orm.public.Photo.where({ id, userId, isOfficial: false }).first();
    if (!photo) return fail("Œuvre introuvable.", 404);
    await db.orm.public.Photo.where({ id, userId, isOfficial: false }).delete();
    return NextResponse.json({ success: true });
  } catch (e) { console.error("MEMBER PHOTOS DELETE", e); return fail("Suppression impossible.", 500); }
}
