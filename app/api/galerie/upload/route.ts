import { NextResponse } from "next/server";
import { mkdir, writeFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import path from "node:path";
import sharp from "sharp";

import { auth } from "@/auth";
import { db } from "@/src/prisma/db";

const MAX_SIZE = 8 * 1024 * 1024;

export async function POST(request: Request) {
  try {
    // 1. Vérifier la connexion
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json(
        {
          success: false,
          message: "Vous devez être connecté.",
        },
        { status: 401 }
      );
    }

    // 2. Vérifier les droits administrateur
    const admin = await db.orm.public.User
      .where({ id: session.user.id })
      .first();

    if (
      !admin ||
      admin.role !== "ADMIN" ||
      admin.status !== "ACTIVE"
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Accès réservé aux administrateurs.",
        },
        { status: 403 }
      );
    }

    // 3. Vérifier l'origine de la requête
    const origin = request.headers.get("origin");
    const expectedOrigin = new URL(request.url).origin;

    if (origin !== expectedOrigin) {
      return NextResponse.json(
        {
          success: false,
          message: "Origine non autorisée.",
        },
        { status: 403 }
      );
    }

    // 4. Vérifier le format de la requête
    const contentType =
      request.headers.get("content-type") || "";

    if (!contentType.startsWith("multipart/form-data")) {
      return NextResponse.json(
        {
          success: false,
          message: "Format de requête invalide.",
        },
        { status: 400 }
      );
    }

    // 5. Récupérer le fichier
    const formData = await request.formData();
    const file = formData.get("image");

    if (!(file instanceof File)) {
      return NextResponse.json(
        {
          success: false,
          message: "Aucune image sélectionnée.",
        },
        { status: 400 }
      );
    }

    // 6. Vérifier le format
    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        {
          success: false,
          message: "Formats acceptés : JPG, PNG et WebP.",
        },
        { status: 400 }
      );
    }

    // 7. Vérifier la taille
    if (file.size === 0 || file.size > MAX_SIZE) {
      return NextResponse.json(
        {
          success: false,
          message: "L'image ne doit pas dépasser 8 Mo.",
        },
        { status: 400 }
      );
    }

    // 8. Lire le fichier
    const buffer = Buffer.from(
      await file.arrayBuffer()
    );

    // 9. Vérifier et convertir l'image
    let optimizedImage: Buffer;

    try {
      const metadata = await sharp(buffer, {
        limitInputPixels: 40000000,
        failOn: "warning",
      }).metadata();

      if (
        !metadata.width ||
        !metadata.height ||
        !["jpeg", "png", "webp"].includes(
          metadata.format || ""
        )
      ) {
        throw new Error("Image invalide");
      }

      optimizedImage = await sharp(buffer, {
        limitInputPixels: 40000000,
      })
        .rotate()
        .resize({
          width: 2000,
          height: 2000,
          fit: "inside",
          withoutEnlargement: true,
        })
        .webp({ quality: 85 })
        .toBuffer();

    } catch {
      return NextResponse.json(
        {
          success: false,
          message: "Le fichier image est invalide.",
        },
        { status: 400 }
      );
    }

    // 10. Créer le dossier de destination
    const uploadDir = path.join(
      process.cwd(),
      "public",
      "galerie"
    );

    await mkdir(uploadDir, {
      recursive: true,
    });

    // 11. Générer un nom unique
    const fileName = `${randomUUID()}.webp`;

    // 12. Enregistrer l'image
    const filePath = path.join(
      uploadDir,
      fileName
    );

    await writeFile(
      filePath,
      optimizedImage,
      { flag: "wx" }
    );

    // 13. Retourner le chemin public
    const imageUrl = `/galerie/${fileName}`;

    return NextResponse.json({
      success: true,
      message: "Image téléchargée avec succès.",
      imageUrl,
    });

  } catch (error) {
    console.error(
      "GALERIE UPLOAD ERROR:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message: "Erreur lors du téléchargement.",
      },
      { status: 500 }
    );
  }
}