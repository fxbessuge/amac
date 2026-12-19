import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { db } from "@/src/prisma/db";

const MAX_BODY_BYTES = 4096;
const MAX_PASSWORD_BYTES = 72;
const ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000;

// Limitation indicative par processus. Prévoir un stockage partagé si plusieurs instances.
const windows = new Map<string, { count: number; until: number }>();

function reply(message: string, status: number) {
  return NextResponse.json({ success: false, message }, { status });
}
function nonEmptyText(value: unknown, max = 100) {
  return typeof value === "string" ? value.trim().slice(0, max + 1) : "";
}

function allowedOrigin(origin: string | null): boolean {
  if (!origin) return false;
  const production = process.env.NODE_ENV === "production";
  const allowed = production
    ? ["https://amacmire.com", "https://www.amacmire.com"]
    : ["http://localhost:3000", "http://127.0.0.1:3000"];
  return allowed.includes(origin);
}

export async function POST(request: Request) {
  try {
    if (!allowedOrigin(request.headers.get("origin"))) {
      return reply("Origine de la demande non autorisée.", 403);
    }
    if (!(request.headers.get("content-type") ?? "").startsWith("application/json")) {
      return reply("Format envoyé invalide.", 415);
    }
    const claimedLength = Number(request.headers.get("content-length") || "0");
    if (claimedLength > MAX_BODY_BYTES) return reply("Données trop volumineuses.", 413);

    const ip = (request.headers.get("x-forwarded-for") || "local").split(",")[0].trim();
    const now = Date.now();
    if (windows.size > 5000) {
      for (const [key, value] of windows) if (value.until < now) windows.delete(key);
    }
    let window = windows.get(ip);
    if (!window || window.until < now) window = { count: 0, until: now + WINDOW_MS };
    window.count++;
    windows.set(ip, window);
    if (window.count > ATTEMPTS) return reply("Trop de demandes. Réessayez plus tard.", 429);

    const raw = await request.text();
    if (Buffer.byteLength(raw, "utf8") > MAX_BODY_BYTES) return reply("Données trop volumineuses.", 413);
    let supplied: unknown;
    try { supplied = JSON.parse(raw); } catch { return reply("Données d'inscription invalides.", 400); }
    if (!supplied || Array.isArray(supplied) || typeof supplied !== "object") {
      return reply("Données d'inscription invalides.", 400);
    }
    const data = supplied as Record<string, unknown>;
    const firstName = nonEmptyText(data.firstName);
    const lastName = nonEmptyText(data.lastName);
    const email = nonEmptyText(data.email, 254).toLowerCase();
    const password = data.password;

    if (!firstName || !lastName || firstName.length > 100 || lastName.length > 100) {
      return reply("Prénom et nom requis (100 caractères maximum chacun).", 400);
    }
    if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return reply("Adresse email invalide.", 400);
    }
    if (typeof password !== "string" || password.length < 8 ||
        Buffer.byteLength(password, "utf8") > MAX_PASSWORD_BYTES || bcrypt.truncates(password)) {
      return reply("Le mot de passe doit contenir au moins 8 caractères et 72 octets maximum.", 400);
    }

    const existingUser = await db.orm.public.User.where({ email }).first();
    if (existingUser) return reply("Cette adresse email est déjà utilisée.", 409);

    const passwordHash = await bcrypt.hash(password, 12);
    try {
      await db.orm.public.User.create({
        firstName,
        lastName,
        email,
        passwordHash,
        role: "MEMBER",
        status: "PENDING",
        emailVerified: false,
      });
    } catch (error) {
      const code = typeof error === "object" && error !== null && "code" in error ? String(error.code) : "";
      if (code === "P2002" || code === "23505") return reply("Cette adresse email est déjà utilisée.", 409);
      throw error;
    }
    return NextResponse.json({
      success: true,
      message: "Votre demande d'inscription est enregistrée. Elle attend la validation de l'administration AMAC.",
    }, { status: 201 });
  } catch (error) {
    console.error("ERREUR INSCRIPTION AMAC", error);
    return reply("L'inscription n'a pas pu être enregistrée. Réessayez plus tard.", 500);
  }
}
