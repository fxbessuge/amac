import { NextResponse } from "next/server";
import { adminId, trustedOrigin } from "@/src/lib/carnet-auth";
import sharp from "sharp";
import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
export async function POST(req: Request) {
  try { if (!await adminId()) return NextResponse.json({ message: "Accès refusé." }, { status: 403 });
    if (!trustedOrigin(req)) return NextResponse.json({ message: "Origine non autorisée." }, { status: 403 });
    const fd = await req.formData(); const file = fd.get("image");
    if (!(file instanceof File) || file.size < 1 || file.size > 8 * 1024 * 1024 || !["image/jpeg","image/png","image/webp"].includes(file.type)) return NextResponse.json({ message: "Image JPG, PNG ou WebP de 8 Mo maximum requise." }, { status: 400 });
    const output = await sharp(Buffer.from(await file.arrayBuffer()), { limitInputPixels: 40000000 }).rotate().resize({ width: 2000, height: 2000, fit: "inside", withoutEnlargement: true }).webp({ quality: 82 }).toBuffer();
    const folder = join(process.cwd(), "public", "carnet"); await mkdir(folder, { recursive: true });
    const name = `${randomUUID()}.webp`; await writeFile(join(folder, name), output, { flag: "wx" });
    return NextResponse.json({ imageUrl: `/carnet/${name}` });
  } catch(e) { console.error("CARNET UPLOAD",e); return NextResponse.json({ message: "Envoi impossible." }, { status: 500 }); }
}
