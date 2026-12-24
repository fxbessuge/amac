import { auth } from "@/auth";
import { db } from "@/src/prisma/db";
export async function adminId() {
  const session = await auth(); if (!session?.user?.id) return null;
  const user = await db.orm.public.User.where({ id: session.user.id }).first();
  return user?.role === "ADMIN" && user.status === "ACTIVE" ? user.id : null;
}
export function trustedOrigin(req: Request) {
  const origin = req.headers.get("origin");
  const allowed = new Set(["https://amacmire.com", "https://www.amacmire.com"]);
  if (process.env.NODE_ENV !== "production") { allowed.add("http://localhost:3000"); allowed.add("http://127.0.0.1:3000"); }
  return !!origin && allowed.has(origin);
}
