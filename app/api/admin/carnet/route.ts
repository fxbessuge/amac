import { NextResponse } from "next/server";
import { db } from "@/src/prisma/db";
import { adminId, trustedOrigin } from "@/src/lib/carnet-auth";
import { validArticle } from "@/src/lib/carnet";
const fail = (message: string, status: number) => NextResponse.json({ message }, { status });
export async function GET() {
  try { if (!await adminId()) return fail("Accès réservé à l'administration.", 403);
    const articles = await db.orm.public.BlogArticle.all();
    articles.sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    return NextResponse.json({ articles }, { headers: { "Cache-Control": "no-store" } });
  } catch(e) { console.error("CARNET GET",e); return fail("Chargement impossible.",500); }
}
export async function POST(req: Request) {
  try { const authorId = await adminId(); if (!authorId) return fail("Accès refusé.",403);
    if (!trustedOrigin(req)) return fail("Origine non autorisée.",403);
    const fields = validArticle(await req.json().catch(() => null)); if (!fields) return fail("Article invalide.",400);
    if (await db.orm.public.BlogArticle.where({ slug: fields.slug }).first()) return fail("Cette adresse est déjà utilisée.",409);
    const article = await db.orm.public.BlogArticle.create({ ...fields, authorId, publishedAt: fields.isPublished ? new Date() : null });
    return NextResponse.json({ article }, { status: 201 });
  } catch(e) { console.error("CARNET POST",e); return fail("Création impossible.",500); }
}
