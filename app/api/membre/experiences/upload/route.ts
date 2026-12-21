import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/src/prisma/db";
import sharp from "sharp";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { randomUUID } from "node:crypto";

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) return NextResponse.json({ message: "Connexion requise." }, { status: 401 });
    const user = await db.orm.public.User.where({ id: session.user.id }).first();
    if (!user || user.status !== "ACTIVE" || !["MEMBER", "ADMIN"].includes(user.role)) return NextResponse.json({ message: "Accès refusé." }, { status: 403 });
    if (request.headers.get("origin") !== new URL(request.url).origin) return NextResponse.json({ message: "Origine non autorisée." }, { status: 403 });
    const form = await request.formData();
    const file = form.get("image");
    if (!(file instanceof File) || file.size === 0 || file.size > 8 * 1024 * 1024 || !["image/jpeg", "image/png", "image/webp"].includes(file.type)) return NextResponse.json({ message: "Image JPG, PNG ou WebP de 8 Mo maximum requise." }, { status: 400 });
    const bytes = Buffer.from(await file.arrayBuffer());
    const output = await sharp(bytes, { limitInputPixels: 40000000 }).rotate().resize({ width: 2000, height: 2000, fit: "inside", withoutEnlargement: true }).webp({ quality: 82 }).toBuffer();
    const folder = join(process.cwd(), "public", "experiences");
    await mkdir(folder, { recursive: true });
    const filename = `${randomUUID()}.webp`;
    await writeFile(join(folder, filename), output, { flag: "wx" });
    return NextResponse.json({ success: true, imageUrl: `/experiences/${filename}` });
  } catch (error) { console.error("EXPERIENCES UPLOAD", error); return NextResponse.json({ message: "Téléversement impossible." }, { status: 500 }); }
}
