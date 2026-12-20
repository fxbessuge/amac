import { NextResponse } from "next/server";
import { db } from "@/src/prisma/db";

// Galerie publique des adhérents : aucune donnée privée ni œuvre masquée.
export async function GET() {
  try {
    const [photos, users] = await Promise.all([
      db.orm.public.Photo.where({ isOfficial: false, isPublished: true }).all(),
      db.orm.public.User.where({ status: "ACTIVE" }).all(),
    ]);

    const artists = new Map(
      users.map((user) => [user.id, `${user.firstName} ${user.lastName}`.trim()])
    );

    const creations = photos
      .filter((photo) => artists.has(photo.userId))
      .map((photo) => ({
        id: photo.id,
        title: photo.title,
        imageUrl: photo.imageUrl,
        description: photo.description ?? "",
        technique: photo.technique ?? "",
        artistId: photo.userId,
        artistName: artists.get(photo.userId)!,
        createdAt: photo.createdAt,
      }))
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

    return NextResponse.json(
      { success: true, creations },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("PUBLIC CREATIONS GET", error);
    return NextResponse.json(
      { success: false, message: "Impossible de charger les créations." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
