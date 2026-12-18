import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";

import { auth } from "@/auth";
import { db } from "@/src/prisma/db";

export async function POST(req: Request) {
  try {
    // Vérification de la session utilisateur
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

    // Vérifier que la requête provient du site
    const origin = req.headers.get("origin");
    const expectedOrigin = new URL(req.url).origin;

    if (origin !== expectedOrigin) {
      return NextResponse.json(
        {
          success: false,
          message: "Requête non autorisée.",
        },
        { status: 403 }
      );
    }

    // Lecture du JSON
    let body: unknown;

    try {
      body = await req.json();
    } catch {
      return NextResponse.json(
        {
          success: false,
          message: "Requête JSON invalide.",
        },
        { status: 400 }
      );
    }

    if (!body || typeof body !== "object") {
      return NextResponse.json(
        {
          success: false,
          message: "Données invalides.",
        },
        { status: 400 }
      );
    }

    const data = body as Record<string, unknown>;

    const {
      currentPassword,
      newPassword,
      confirmPassword,
    } = data;

    if (
      typeof currentPassword !== "string" ||
      typeof newPassword !== "string" ||
      typeof confirmPassword !== "string"
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Tous les champs sont obligatoires.",
        },
        { status: 400 }
      );
    }

    if (
      !currentPassword ||
      !newPassword ||
      !confirmPassword
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Tous les champs sont obligatoires.",
        },
        { status: 400 }
      );
    }

    if (
      newPassword.length < 12 ||
      Buffer.byteLength(newPassword, "utf8") > 72
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Le mot de passe doit contenir au moins 12 caractères et ne pas dépasser 72 octets.",
        },
        { status: 400 }
      );
    }

    if (newPassword !== confirmPassword) {
      return NextResponse.json(
        {
          success: false,
          message: "Les nouveaux mots de passe ne correspondent pas.",
        },
        { status: 400 }
      );
    }

    if (currentPassword === newPassword) {
      return NextResponse.json(
        {
          success: false,
          message: "Choisissez un nouveau mot de passe différent.",
        },
        { status: 400 }
      );
    }

    // Rechercher l'utilisateur connecté
    const user = await db.orm.public.User
      .where({
        id: session.user.id,
      })
      .first();

    if (
      !user ||
      user.status !== "ACTIVE" ||
      !user.passwordHash
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Compte non autorisé.",
        },
        { status: 403 }
      );
    }

    // Vérifier l'ancien mot de passe
    const validPassword = await bcrypt.compare(
      currentPassword,
      user.passwordHash
    );

    if (!validPassword) {
      return NextResponse.json(
        {
          success: false,
          message: "Mot de passe actuel incorrect.",
        },
        { status: 400 }
      );
    }

    // Générer le nouveau hash
    const passwordHash = await bcrypt.hash(
      newPassword,
      12
    );

    // Modifier uniquement le mot de passe
    const updatedUser = await db.orm.public.User
      .where({
        id: user.id,
        passwordHash: user.passwordHash,
      })
      .update({
        passwordHash,
      });

    if (!updatedUser) {
      return NextResponse.json(
        {
          success: false,
          message: "Le mot de passe a été modifié entre-temps. Réessayez.",
        },
        { status: 409 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Mot de passe modifié avec succès.",
    });

  } catch (error) {
    console.error("CHANGE PASSWORD ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Erreur serveur.",
      },
      {
        status: 500,
      }
    );
  }
}