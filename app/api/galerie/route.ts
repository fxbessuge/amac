import { NextResponse } from "next/server";

import { auth } from "@/auth";
import { db } from "@/src/prisma/db";

// Vérifier les droits administrateur dans PostgreSQL
async function getAdmin() {
  const session = await auth();

  if (!session?.user?.id) {
    return null;
  }

  const user = await db.orm.public.User
    .where({ id: session.user.id })
    .first();

  if (
    !user ||
    user.role !== "ADMIN" ||
    user.status !== "ACTIVE"
  ) {
    return null;
  }

  return user;
}

// GET : consultation de la galerie
export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const adminMode = url.searchParams.get("admin") === "1";

    if (adminMode) {
      const admin = await getAdmin();

      if (!admin) {
        return NextResponse.json(
          { success: false, message: "Accès interdit." },
          { status: 403 }
        );
      }
    }

    const photos = adminMode
      ? await db.orm.public.Photo
          .where({ isOfficial: true })
          .all()
      : await db.orm.public.Photo
          .where({
            isOfficial: true,
            isPublished: true,
          })
          .all();

    // Trier les œuvres par date décroissante
    const sortedPhotos = [...photos].sort(
      (a, b) =>
        new Date(b.createdAt).getTime() -
        new Date(a.createdAt).getTime()
    );

    return NextResponse.json({
      success: true,
      photos: sortedPhotos.map((photo) => ({
        id: photo.id,
        title: photo.title,
        imageUrl: photo.imageUrl,
        description: photo.description,
        artistName: photo.artistName,
        technique: photo.technique,
        isPublished: photo.isPublished,
        createdAt: photo.createdAt,
      })),
    });

  } catch (error) {
    console.error("GALERIE GET ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Impossible de charger la galerie.",
      },
      { status: 500 }
    );
  }
}

// POST : création réservée à l'administrateur
export async function POST(request: Request) {
  try {
    const admin = await getAdmin();

    if (!admin) {
      return NextResponse.json(
        {
          success: false,
          message: "Accès réservé aux administrateurs.",
        },
        { status: 403 }
      );
    }

    // Vérification de l'origine de la requête
    const origin = request.headers.get("origin");
    const expectedOrigin = new URL(request.url).origin;

    const allowedOrigins =
  process.env.NODE_ENV === "production"
    ? ["https://amacmire.com", "https://www.amacmire.com"]
    : ["http://localhost:3000", "http://127.0.0.1:3000"];

if (!origin || !allowedOrigins.includes(origin)) {
      return NextResponse.json(
        {
          success: false,
          message: "Origine non autorisée.",
        },
        { status: 403 }
      );
    }

    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        {
          success: false,
          message: "JSON invalide.",
        },
        { status: 400 }
      );
    }

    if (
      !body ||
      typeof body !== "object" ||
      Array.isArray(body)
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Données invalides.",
        },
        { status: 400 }
      );
    }

    const data = body as Record<string, unknown>;

    const title = data.title;
    const imageUrl = data.imageUrl;
    const description = data.description;
    const artistName = data.artistName;
    const technique = data.technique;
    const isPublished = data.isPublished;

    if (
      typeof title !== "string" ||
      !title.trim() ||
      title.length > 200 ||
      typeof imageUrl !== "string" ||
      !imageUrl.trim()
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Titre ou image invalide.",
        },
        { status: 400 }
      );
    }

    // Première version : images stockées dans public/galerie
    if (
      !/^\/galerie\/[a-zA-Z0-9_-]+\.(jpg|jpeg|png|webp)$/i.test(
        imageUrl
      )
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "L'image doit être placée dans public/galerie.",
        },
        { status: 400 }
      );
    }

    if (
      [description, artistName, technique].some(
        (value) =>
          value !== undefined &&
          (typeof value !== "string" || value.length > 2000)
      ) ||
      (isPublished !== undefined &&
        typeof isPublished !== "boolean")
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Informations invalides.",
        },
        { status: 400 }
      );
    }

    const photo = await db.orm.public.Photo.create({
      title: title.trim(),
      imageUrl,

      description:
        typeof description === "string"
          ? description.trim()
          : null,

      artistName:
        typeof artistName === "string"
          ? artistName.trim()
          : null,

      technique:
        typeof technique === "string"
          ? technique.trim()
          : null,

      isOfficial: true,
      isPublished: isPublished === true,

      userId: admin.id,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Œuvre enregistrée avec succès.",
        photo: {
          id: photo.id,
          title: photo.title,
          imageUrl: photo.imageUrl,
          artistName: photo.artistName,
          technique: photo.technique,
          isPublished: photo.isPublished,
        },
      },
      { status: 201 }
    );

  } catch (error) {
    console.error("GALERIE POST ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Erreur lors de l'enregistrement.",
      },
      { status: 500 }
    );
  }
}