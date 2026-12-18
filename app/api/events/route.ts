import { NextRequest, NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { db } from "@/src/prisma/db";



function isAuthorized(req: NextRequest): boolean {
  const secret = process.env.EVENTS_ADMIN_TOKEN;

  if (!secret || secret.length < 32) {
    return false;
  }

  const received = req.headers.get("x-admin-token");

  if (!received) {
    return false;
  }

  const a = Buffer.from(received);
  const b = Buffer.from(secret);

  return a.length === b.length && timingSafeEqual(a, b);
}

function parseDate(value: unknown): Date | null {
  if (typeof value !== "string") return null;

  // Une date doit inclure un fuseau horaire explicite.
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:\d{2})$/.test(value)) {
    return null;
  }

  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? null : date;
}

// ========================================
// GET : liste publique des événements
// ========================================

export async function GET() {
  try {
    const events = await db.orm.public.Event
      .orderBy((e) => e.startDate.asc())
      .limit(100)
      .all();

    return NextResponse.json({
      success: true,
      events,
    });
  } catch (error) {
    console.error("EVENTS GET ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Impossible de récupérer les événements",
      },
      { status: 500 }
    );
  }
}

// ========================================
// POST : création d'un événement
// ========================================

export async function POST(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json(
      {
        success: false,
        message: "Accès non autorisé",
      },
      { status: 401 }
    );
  }

  try {
    let body: unknown;

    try {
      body = await req.json();
    } catch {
      return NextResponse.json(
        {
          success: false,
          message: "JSON invalide ou absent",
        },
        { status: 400 }
      );
    }

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        {
          success: false,
          message: "Données invalides",
        },
        { status: 400 }
      );
    }

    const data = body as Record<string, unknown>;

    const title =
      typeof data.title === "string" ? data.title.trim() : "";

    const description =
      typeof data.description === "string"
        ? data.description.trim()
        : "";

    const startDate = parseDate(data.startDate);

    const endDate =
      data.endDate === null ||
      data.endDate === undefined ||
      data.endDate === ""
        ? null
        : parseDate(data.endDate);

    if (
      !title ||
      !description ||
      title.length > 200 ||
      description.length > 10000 ||
      !startDate
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Titre, description ou date invalide",
        },
        { status: 400 }
      );
    }

    if (
      data.endDate !== null &&
      data.endDate !== undefined &&
      data.endDate !== "" &&
      !endDate
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Date de fin invalide",
        },
        { status: 400 }
      );
    }

    if (endDate && endDate < startDate) {
      return NextResponse.json(
        {
          success: false,
          message: "La date de fin précède la date de début",
        },
        { status: 400 }
      );
    }

    const event = await db.orm.public.Event.create({
      title,
      description,
      startDate,
      endDate,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Événement créé avec succès",
        event,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("EVENTS POST ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Erreur lors de la création de l'événement",
      },
      { status: 500 }
    );
  }
}