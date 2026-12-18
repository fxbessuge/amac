import NextAuth, { type DefaultSession } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";

import { db } from "@/src/prisma/db";

type UserRole = "ADMIN" | "MEMBER";

// Extension des types Auth.js de l'utilisateur et de la session.
declare module "next-auth" {
  interface User {
    role?: UserRole;
  }

  interface Session {
    user: {
      id: string;
      role: UserRole;
    } & DefaultSession["user"];
  }
}

// Le JWT standard accepte des attributs supplementaires.
// Ne pas augmenter "next-auth/jwt" ici : ce sous-module n'est pas
// resolu dans l'installation actuelle du projet.
export const { handlers, auth, signIn, signOut } = NextAuth({
  session: {
    strategy: "jwt",
  },

  pages: {
    signIn: "/connexion",
  },

  providers: [
    Credentials({
      name: "Email et mot de passe",

      credentials: {
        email: {
          label: "Adresse email",
          type: "email",
        },
        password: {
          label: "Mot de passe",
          type: "password",
        },
      },

      async authorize(credentials) {
        const email = credentials?.email;
        const password = credentials?.password;

        if (typeof email !== "string" || typeof password !== "string") {
          return null;
        }

        const user = await db.orm.public.User
          .where({
            email: email.trim().toLowerCase(),
          })
          .first();

        if (!user || !user.passwordHash) {
          return null;
        }

        const validPassword = await bcrypt.compare(password, user.passwordHash);
        if (!validPassword) {
          return null;
        }

        // Le compte doit etre active.
        if (user.status !== "ACTIVE") {
          return null;
        }

        // Seuls les roles reconnus sont acceptes.
        if (user.role !== "ADMIN" && user.role !== "MEMBER") {
          return null;
        }

        return {
          id: user.id,
          name: `${user.firstName} ${user.lastName}`,
          email: user.email,
          role: user.role,
        };
      },
    }),
  ],

  callbacks: {
    // Enregistrer le role dans le JWT.
    async jwt({ token, user }) {
      if (user) {
        token.role = user.role;
      }

      return token;
    },

    // Exposer le role dans la session.
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.sub ?? "";
        session.user.role = token.role === "ADMIN" ? "ADMIN" : "MEMBER";
      }

      return session;
    },
  },
});
