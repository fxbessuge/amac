import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/src/prisma/db";
import { mkdir, writeFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import path from "node:path";
import sharp from "sharp";
const fail = (message: string, status: number) => NextResponse.json({ success: false, message }, { status });
export async function POST(req: Request) {
  try {
    const session = await auth(); if (!session?.user?.id) return fail("Connexion nécessaire.", 401);
    const user = await db.orm.public.User.where({ id: session.user.id }).first();
    if (!user || user.status !== "ACTIVE") return fail("Compte non validé.", 403);
    const allowed = new Set(["https://amacmire.com", "https://www.amacmire.com"]);
    if (process.env.NODE_ENV !== "production") { allowed.add("http://localhost:3000"); allowed.add("http://127.0.0.1:3000"); }
    if (!allowed.has(req.headers.get("origin") || "")) return fail("Origine non autorisée.", 403);
    if (!(req.headers.get("content-type") || "").startsWith("multipart/form-data")) return fail("Format invalide.", 415);
    const length = Number(req.headers.get("content-length"));
    if (Number.isFinite(length) && length > 9 * 1024 * 1024) return fail("Fichier trop volumineux.", 413);
    const data = await req.formData(); const file = data.get("image");
    if (!(file instanceof File) || !["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size < 1 || file.size > 8 * 1024 * 1024) return fail("Image JPG, PNG ou WebP de 8 Mo maximum requise.", 400);
    const input = Buffer.from(await file.arrayBuffer());
    let output: Buffer;
    try {
      const meta = await sharp(input, { limitInputPixels: 40000000, failOn: "warning" }).metadata();
      if (!meta.width || !meta.height || !["jpeg", "png", "webp"].includes(meta.format || "")) return fail("Image invalide.", 400);
      output = await sharp(input, { limitInputPixels: 40000000 }).rotate().resize({ width: 2000, height: 2000, fit: "inside", withoutEnlargement: true }).webp({ quality: 85 }).toBuffer();
    } catch { return fail("Image invalide.", 400); }
    const name = `${randomUUID()}.webp`;
    const folder = path.join(process.cwd(), "public", "galerie");
    await mkdir(folder, { recursive: true });
    await writeFile(path.join(folder, name), output, { flag: "wx" });
    return NextResponse.json({ success: true, imageUrl: `/galerie/${name}` });
  } catch (e) { console.error("MEMBER UPLOAD", e); return fail("Téléchargement impossible.", 500); }
}
