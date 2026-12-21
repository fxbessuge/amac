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
function sameOrigin(request: Request) {
  const origin = request.headers.get("origin");

  const allowed = new Set([
    "https://amacmire.com",
    "https://www.amacmire.com",
  ]);

  if (process.env.NODE_ENV !== "production") {
    allowed.add("http://localhost:3000");
    allowed.add("http://127.0.0.1:3000");
  }

  return !!origin && allowed.has(origin);
}

function parseFields(raw: unknown) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const data = raw as Record<string, unknown>;
  const title = typeof data.title === "string" ? data.title.trim() : "";
  const content = typeof data.content === "string" ? data.content.trim() : "";
  const category = typeof data.category === "string" ? data.category.trim() : "";
  const date = data.experienceDate === "" || data.experienceDate == null ? null : typeof data.experienceDate === "string" ? new Date(data.experienceDate) : null;
  const imageUrls = data.imageUrls;
  if (!title || title.length > 160 || !content || content.length > 10000 || category.length > 100 ||
      (date !== null && Number.isNaN(date.getTime())) ||
      !Array.isArray(imageUrls) || imageUrls.length > 10 ||
      !imageUrls.every((url) => typeof url === "string" && /^\/experiences\/[a-f0-9-]{36}\.webp$/.test(url))) return null;
  return { title, content, category: category || null, experienceDate: date, imageUrls: imageUrls as string[], isPublished: data.isPublished === true };
}
export async function GET() {
  try {
    const id = await memberId();
    if (!id) return fail("Connexion membre actif nécessaire.", 403);
    const experiences = await db.orm.public.ArtisticExperience.where({ userId: id }).all();
    experiences.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    return NextResponse.json({ success: true, experiences }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) { console.error("EXPERIENCES GET", error); return fail("Erreur de chargement.", 500); }
}
export async function POST(request: Request) {
  try {
    const id = await memberId(); if (!id) return fail("Accès refusé.", 403);
    if (!sameOrigin(request)) return fail("Origine non autorisée.", 403);
    const fields = parseFields(await request.json().catch(() => null));
    if (!fields) return fail("Champs invalides.", 400);
    const experience = await db.orm.public.ArtisticExperience.create({ ...fields, userId: id });
    return NextResponse.json({ success: true, experience }, { status: 201 });
  } catch (error) { console.error("EXPERIENCES POST", error); return fail("Création impossible.", 500); }
}
export async function PATCH(request: Request) {
  try {
    const userId = await memberId(); if (!userId) return fail("Accès refusé.", 403);
    if (!sameOrigin(request)) return fail("Origine non autorisée.", 403);
    const raw: unknown = await request.json().catch(() => null);
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return fail("Données invalides.", 400);
    const data = raw as Record<string, unknown>;
    if (typeof data.id !== "string" || !data.id || data.id.length > 200) return fail("Identifiant invalide.", 400);
    const fields = parseFields(data); if (!fields) return fail("Champs invalides.", 400);
    const experience = await db.orm.public.ArtisticExperience.where({ id: data.id, userId }).update(fields);
    if (!experience) return fail("Expérience introuvable.", 404);
    return NextResponse.json({ success: true, experience });
  } catch (error) { console.error("EXPERIENCES PATCH", error); return fail("Modification impossible.", 500); }
}
export async function DELETE(request: Request) {
  try {
    const userId = await memberId(); if (!userId) return fail("Accès refusé.", 403);
    if (!sameOrigin(request)) return fail("Origine non autorisée.", 403);
    const raw: unknown = await request.json().catch(() => null);
    const id = raw && typeof raw === "object" && !Array.isArray(raw) ? (raw as Record<string, unknown>).id : null;
    if (typeof id !== "string" || !id || id.length > 200) return fail("Identifiant invalide.", 400);
    const existing = await db.orm.public.ArtisticExperience.where({ id, userId }).first();
    if (!existing) return fail("Expérience introuvable.", 404);
    await db.orm.public.ArtisticExperience.where({ id, userId }).deleteAll();
    return NextResponse.json({ success: true });
  } catch (error) { console.error("EXPERIENCES DELETE", error); return fail("Suppression impossible.", 500); }
}
