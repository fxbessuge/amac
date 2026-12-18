import { NextResponse } from "next/server";
import { db } from "@/src/prisma/db";
import { hashPassword } from "@/src/lib/password";
export async function POST(req: Request) {
  try {
    const rawBody = await req.text();

    console.log("BODY RECU =", rawBody);

    const body = JSON.parse(rawBody);

    const {
      firstName,
      lastName,
      email,
      password,
    } = body;

    // suite du code...


    const existingUser =
      await db.orm.public.User
        .where({ email })
        .first();

    if (existingUser) {
      return NextResponse.json(
        {
          success: false,
          message: "Cet email existe déjà",
        },
        { status: 409 }
      );
    }

    const passwordHash =
      await hashPassword(password);

    const user =
      await db.orm.public.User.create({
        firstName,
        lastName,
        email,
        passwordHash,
        role: "MEMBER",
        status: "PENDING",
      });

    return NextResponse.json({
      success: true,
      user,
    });
  } catch (error) {
  console.error("REGISTER ERROR:", error);

  return NextResponse.json(
    {
      success: false,
      error: String(error),
    },
    {
      status: 500,
    }
  );
}
}