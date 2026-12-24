import { NextResponse } from "next/server";
import { db } from "@/src/prisma/db";
import { adminId, trustedOrigin } from "@/src/lib/carnet-auth";
import { validArticle } from "@/src/lib/carnet";
type Context = { params: Promise<{ id: string }> };
const fail = (message: string, status: number) => NextResponse.json({ message }, { status });
export async function GET(_req: Request, { params }: Context) {
  try { if (!await adminId()) return fail("Accès refusé.",403);
    const { id } = await params; const article = await db.orm.public.BlogArticle.where({ id }).first();
    return article ? NextResponse.json({ article }) : fail("Article introuvable.",404);
  } catch(e) { console.error("CARNET GET ID",e); return fail("Chargement impossible.",500); }
}
export async function PATCH(req: Request, { params }: Context) {
  try { if (!await adminId()) return fail("Accès refusé.",403);
    if (!trustedOrigin(req)) return fail("Origine non autorisée.",403);
    const { id } = await params;
    const original = await db.orm.public.BlogArticle.where({ id }).first(); if (!original) return fail("Article introuvable.",404);
    const fields = validArticle(await req.json().catch(() => null)); if (!fields) return fail("Article invalide.",400);
    const duplicate = await db.orm.public.BlogArticle.where({ slug: fields.slug }).first();
    if (duplicate && duplicate.id !== id) return fail("Cette adresse est déjà utilisée.",409);
    const article = await db.orm.public.BlogArticle.where({ id }).update({ ...fields, publishedAt: fields.isPublished ? (original.publishedAt || new Date()) : null });
    return NextResponse.json({ article });
  } catch(e) { console.error("CARNET PATCH",e); return fail("Modification impossible.",500); }
}
export async function DELETE(req: Request, { params }: Context) {
  try { if (!await adminId()) return fail("Accès refusé.",403);
    if (!trustedOrigin(req)) return fail("Origine non autorisée.",403);
    const { id } = await params; const existing = await db.orm.public.BlogArticle.where({ id }).first();
    if (!existing) return fail("Article introuvable.",404);
    await db.orm.public.BlogArticle.where({ id }).deleteAll();
    return NextResponse.json({ success: true });
  } catch(e) { console.error("CARNET DELETE",e); return fail("Suppression impossible.",500); }
}
