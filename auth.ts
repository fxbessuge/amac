import NextAuth, { type DefaultSession } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";

import { db } from "@/src/prisma/db";

type UserRole = "ADMIN" | "MEMBER";

// Extension des types Auth.js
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

declare module "next-auth/jwt" {
  interface JWT {
    role?: UserRole;
  }
}

export const {
  handlers,
  auth,
  signIn,
  signOut,
} = NextAuth({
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

        if (
          typeof email !== "string" ||
          typeof password !== "string"
        ) {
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

        const validPassword = await bcrypt.compare(
          password,
          user.passwordHash
        );

        if (!validPassword) {
          return null;
        }

        // Le compte doit être activé.
        if (user.status !== "ACTIVE") {
          return null;
        }

        // Seuls les rôles reconnus sont acceptés.
        if (
          user.role !== "ADMIN" &&
          user.role !== "MEMBER"
        ) {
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
    // Enregistrer le rôle dans le JWT.
    async jwt({ token, user }) {
      if (user) {
        token.role = user.role;
      }

      return token;
    },

    // Exposer le rôle dans la session.
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.sub ?? "";

        session.user.role =
          token.role === "ADMIN" ? "ADMIN" : "MEMBER";
      }

      return session;
    },
  },
});