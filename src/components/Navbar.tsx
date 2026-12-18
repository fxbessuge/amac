"use client";

import Link from "next/link";
import Image from "next/image";

import { useState, useRef, useEffect } from "react";
import { usePathname } from "next/navigation";

import {
  SessionProvider,
  useSession,
  signOut,
} from "next-auth/react";

const menuItems = [
  { label: "Accueil", href: "/" },
  { label: "Association", href: "/association" },
  { label: "Ateliers", href: "/ateliers" },
  { label: "Agenda", href: "/agenda" },
  { label: "Galerie", href: "/galerie" },
];

function NavbarContent() {
  const { data: session, status } = useSession();

  const pathname = usePathname();

  const [mobileOpen, setMobileOpen] = useState(false);

  const accountMenuRef = useRef<HTMLDetailsElement>(null);

  const connected = status === "authenticated";
  const loading = status === "loading";

  const isAdmin =
    connected && session?.user?.role === "ADMIN";

  const userName =
    session?.user?.name || "Mon compte";

  useEffect(() => {
    setMobileOpen(false);

    if (accountMenuRef.current) {
      accountMenuRef.current.open = false;
    }
  }, [pathname]);

  useEffect(() => {
    function closeAccountMenu(event: MouseEvent) {
      if (
        accountMenuRef.current &&
        !accountMenuRef.current.contains(
          event.target as Node
        )
      ) {
        accountMenuRef.current.open = false;
      }
    }

    document.addEventListener(
      "mousedown",
      closeAccountMenu
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        closeAccountMenu
      );
    };
  }, []);

  function isActive(href: string) {
    return pathname === href;
  }

  function closeMenus() {
    setMobileOpen(false);

    if (accountMenuRef.current) {
      accountMenuRef.current.open = false;
    }
  }

  async function handleLogout() {
    closeMenus();

    await signOut({
      callbackUrl: "/",
    });
  }

  return (
    <header className="sticky top-0 z-50 bg-white shadow-sm">

      <div className="max-w-7xl mx-auto px-4">

        <div className="flex items-center justify-between min-h-20 gap-4">

          {/* LOGO */}

          <Link
            href="/"
            onClick={closeMenus}
            className="flex items-center gap-3 shrink-0"
          >
            <Image
              src="/logo-amac.png"
              alt="Logo AMAC"
              width={55}
              height={55}
              className="object-contain"
            />

            <span className="font-bold text-xl text-slate-800">
              AMAC
            </span>
          </Link>

          {/* NAVIGATION DESKTOP */}

          <nav
            aria-label="Navigation principale"
            className="hidden lg:flex items-center gap-5"
          >

            {menuItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`text-sm font-medium transition-colors ${
                  isActive(item.href)
                    ? "text-blue-600"
                    : "text-slate-700 hover:text-blue-600"
                }`}
              >
                {item.label}
              </Link>
            ))}

          </nav>

          {/* ESPACE UTILISATEUR DESKTOP */}

          <div className="hidden lg:flex items-center gap-3">

            {loading ? (
              <span className="text-sm text-slate-500">
                Chargement...
              </span>
            ) : !connected ? (
              <>
                <Link
                  href="/connexion"
                  className="text-sm font-medium text-slate-700 hover:text-blue-600"
                >
                  Connexion
                </Link>

                <Link
                  href="/inscription"
                  className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-4 py-2 rounded-lg"
                >
                  Inscription
                </Link>
              </>
            ) : (

              <details
                ref={accountMenuRef}
                className="relative"
              >

                <summary className="cursor-pointer list-none flex items-center gap-2 rounded-lg px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 font-medium text-sm">
                  <span aria-hidden="true">👤</span>

                  <span className="max-w-40 truncate">
                    {userName}
                  </span>

                  <span aria-hidden="true">▾</span>
                </summary>

                <div className="absolute right-0 mt-2 w-64 bg-white border border-slate-200 rounded-xl shadow-xl p-2">

                  <div className="px-3 py-3 border-b border-slate-100 mb-2">

                    <p className="font-semibold text-slate-800 truncate">
                      {session.user?.name}
                    </p>

                    <p className="text-xs text-slate-500 truncate">
                      {session.user?.email}
                    </p>

                    <p className="text-xs text-blue-600 mt-1">
                      {isAdmin ? "Administrateur" : "Adhérent"}
                    </p>

                  </div>

                  <Link
                    href="/changer-mot-de-passe"
                    onClick={closeMenus}
                    className="block px-3 py-2 rounded-lg text-sm text-slate-700 hover:bg-slate-100"
                  >
                    🔐 Changer mon mot de passe
                  </Link>

                  {/* MENU ADMIN */}

                  {isAdmin && (
                    <>
                      <div className="border-t border-slate-100 my-2" />

                      <p className="px-3 py-2 text-xs font-semibold text-slate-400 uppercase">
                        Administration
                      </p>

                      <Link
                        href="/admin/events"
                        onClick={closeMenus}
                        className="block px-3 py-2 rounded-lg text-sm text-slate-700 hover:bg-slate-100"
                      >
                        📅 Gestion des événements
                      </Link>
                    </>
                  )}

                  <div className="border-t border-slate-100 my-2" />

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full text-left px-3 py-2 rounded-lg text-sm text-red-600 hover:bg-red-50"
                  >
                    🚪 Déconnexion
                  </button>

                </div>
              </details>

            )}

          </div>

          {/* BOUTON MOBILE */}

          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label={
              mobileOpen
                ? "Fermer le menu"
                : "Ouvrir le menu"
            }
            aria-expanded={mobileOpen}
            aria-controls="mobile-navbar"
            className="lg:hidden p-2 rounded-lg text-slate-800 hover:bg-slate-100"
          >
            <span className="text-2xl" aria-hidden="true">
              {mobileOpen ? "✕" : "☰"}
            </span>
          </button>

        </div>

        {/* MENU MOBILE */}

        {mobileOpen && (
          <nav
            id="mobile-navbar"
            aria-label="Navigation mobile"
            className="lg:hidden pb-5 border-t border-slate-100"
          >

            <div className="flex flex-col gap-1 pt-4">

              {menuItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={closeMenus}
                  className={`px-4 py-3 rounded-lg font-medium ${
                    isActive(item.href)
                      ? "bg-blue-50 text-blue-600"
                      : "text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  {item.label}
                </Link>
              ))}

              <div className="border-t border-slate-200 my-3" />

              {loading ? (
                <p className="px-4 py-3 text-slate-500">
                  Chargement...
                </p>
              ) : !connected ? (
                <>

                  <Link
                    href="/connexion"
                    onClick={closeMenus}
                    className="px-4 py-3 rounded-lg text-slate-700 hover:bg-slate-100"
                  >
                    Connexion
                  </Link>

                  <Link
                    href="/inscription"
                    onClick={closeMenus}
                    className="bg-blue-600 text-white text-center font-semibold px-4 py-3 rounded-lg mt-2"
                  >
                    Inscription
                  </Link>

                </>
              ) : (
                <>

                  <div className="px-4 py-3 bg-slate-50 rounded-lg mb-2">

                    <p className="font-semibold text-slate-800">
                      {session.user?.name}
                    </p>

                    <p className="text-sm text-slate-500">
                      {session.user?.email}
                    </p>

                    <p className="text-xs text-blue-600 mt-1">
                      {isAdmin ? "Administrateur" : "Adhérent"}
                    </p>

                  </div>

                  <Link
                    href="/changer-mot-de-passe"
                    onClick={closeMenus}
                    className="px-4 py-3 rounded-lg text-slate-700 hover:bg-slate-100"
                  >
                    🔐 Changer mon mot de passe
                  </Link>

                  {isAdmin && (
                    <>

                      <p className="px-4 pt-4 pb-2 text-xs font-semibold text-slate-400 uppercase">
                        Administration
                      </p>

                      <Link
                        href="/admin/events"
                        onClick={closeMenus}
                        className="px-4 py-3 rounded-lg text-slate-700 hover:bg-slate-100"
                      >
                        📅 Gestion des événements
                      </Link>

                    </>
                  )}

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="text-left px-4 py-3 rounded-lg text-red-600 hover:bg-red-50"
                  >
                    🚪 Déconnexion
                  </button>

                </>
              )}

            </div>

          </nav>
        )}

      </div>

    </header>
  );
}

export default function Navbar() {
  return (
    <SessionProvider>
      <NavbarContent />
    </SessionProvider>
  );
}