import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/src/prisma/db";

type Context = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Context) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, message: "Connexion requise." },
        { status: 401 }
      );
    }

    const admin = await db.orm.public.User
      .where({ id: session.user.id })
      .first();

    if (!admin || admin.role !== "ADMIN" || admin.status !== "ACTIVE") {
      return NextResponse.json(
        { success: false, message: "Accès réservé aux administrateurs actifs." },
        { status: 403 }
      );
    }

    // Vérifier l'origine publique autorisée, sans dépendre de request.url.
    const origin = request.headers.get("origin");
    const allowedOrigins =
      process.env.NODE_ENV === "production"
        ? ["https://amacmire.com", "https://www.amacmire.com"]
        : ["http://localhost:3000", "http://127.0.0.1:3000"];

    if (!origin || !allowedOrigins.includes(origin)) {
      return NextResponse.json(
        { success: false, message: "Origine non autorisée." },
        { status: 403 }
      );
    }

    if (!request.headers.get("content-type")?.includes("application/json")) {
      return NextResponse.json(
        { success: false, message: "Format JSON requis." },
        { status: 415 }
      );
    }

    const { id } = await params;
    if (!id || id.length > 200) {
      return NextResponse.json(
        { success: false, message: "Identifiant invalide." },
        { status: 400 }
      );
    }

    const original = await db.orm.public.Photo
      .where({ id, isOfficial: true })
      .first();

    if (!original) {
      return NextResponse.json(
        { success: false, message: "Œuvre officielle introuvable." },
        { status: 404 }
      );
    }

    const raw: unknown = await request.json().catch(() => null);
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
      return NextResponse.json(
        { success: false, message: "Données JSON invalides." },
        { status: 400 }
      );
    }

    const data = raw as Record<string, unknown>;
    const permitted = [
      "title", "artistName", "technique", "description", "imageUrl", "isPublished",
    ];
    if (Object.keys(data).some((key) => !permitted.includes(key))) {
      return NextResponse.json(
        { success: false, message: "Un champ non autorisé a été transmis." },
        { status: 400 }
      );
    }

    if (typeof data.title !== "string" || !data.title.trim() || data.title.length > 200) {
      return NextResponse.json(
        { success: false, message: "Le titre est obligatoire (200 caractères maximum)." },
        { status: 400 }
      );
    }

    if (
      typeof data.imageUrl !== "string" ||
      !/^\/galerie\/[A-Za-z0-9_-]+\.(jpg|jpeg|png|webp)$/i.test(data.imageUrl)
    ) {
      return NextResponse.json(
        { success: false, message: "Chemin d'image invalide." },
        { status: 400 }
      );
    }

    for (const field of ["artistName", "technique", "description"] as const) {
      const value = data[field];
      if (value !== null && (typeof value !== "string" || value.length > 2000)) {
        return NextResponse.json(
          { success: false, message: `Le champ ${field} est invalide.` },
          { status: 400 }
        );
      }
    }

    if (typeof data.isPublished !== "boolean") {
      return NextResponse.json(
        { success: false, message: "Statut de publication invalide." },
        { status: 400 }
      );
    }

    const updated = await db.orm.public.Photo
      .where({ id, isOfficial: true })
      .update({
        title: data.title.trim(),
        imageUrl: data.imageUrl,
        artistName: typeof data.artistName === "string" ? data.artistName.trim() || null : null,
        technique: typeof data.technique === "string" ? data.technique.trim() || null : null,
        description: typeof data.description === "string" ? data.description.trim() || null : null,
        isPublished: data.isPublished,
      });

    if (!updated) {
      return NextResponse.json(
        { success: false, message: "Œuvre introuvable pendant la mise à jour." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Œuvre modifiée avec succès.",
      photo: {
        id: updated.id,
        title: updated.title,
        imageUrl: updated.imageUrl,
        artistName: updated.artistName,
        technique: updated.technique,
        description: updated.description,
        isPublished: updated.isPublished,
      },
    });
  } catch (error) {
    console.error("GALERIE PATCH ERROR:", error);
    return NextResponse.json(
      { success: false, message: "Erreur serveur pendant la modification." },
      { status: 500 }
    );
  }
}
