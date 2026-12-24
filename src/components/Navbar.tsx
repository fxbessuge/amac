"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, useRef, useEffect } from "react";
import { usePathname } from "next/navigation";
import { SessionProvider, useSession, signOut } from "next-auth/react";

const menuItems = [
  { label: "Accueil", href: "/" },
  { label: "Association", href: "/association" },
  { label: "Ateliers", href: "/ateliers" },
  { label: "Agenda", href: "/agenda" },
  { label: "Galerie", href: "/galerie" },
  { label: "Le Carnet", href: "/carnet" },
  { label: "Créations des adhérents", href: "/creations" },
];
const adminItems = [
  { label: "🏠 Tableau de bord", href: "/admin" },
  { label: "👥 Gestion des membres", href: "/admin/users" },
  { label: "🖼️ Galerie officielle", href: "/admin/galerie" },
  { label: "📚 Gérer le Carnet", href: "/admin/carnet" },
  { label: "📅 Gestion des événements", href: "/admin/events" },
];
const memberItems = [
  { label: "🏠 Mon espace", href: "/membre" },
  { label: "🎨 Mes créations", href: "/membre/creations" },
  { label: "👤 Mon profil", href: "/membre/profil" },
];

function NavbarContent() {
  const { data: session, status } = useSession();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const accountMenuRef = useRef<HTMLDetailsElement>(null);
  const connected = status === "authenticated";
  const loading = status === "loading";
  const isAdmin = connected && session?.user?.role === "ADMIN";
  const userName = session?.user?.name || session?.user?.email || "Mon compte";
  const accountItems = isAdmin ? adminItems : memberItems;
  const accountHref = isAdmin ? "/admin" : "/membre";

  useEffect(() => {
    setMobileOpen(false);
    if (accountMenuRef.current) accountMenuRef.current.open = false;
  }, [pathname]);

  useEffect(() => {
    function closeAccountMenu(event: MouseEvent) {
      if (accountMenuRef.current && !accountMenuRef.current.contains(event.target as Node)) {
        accountMenuRef.current.open = false;
      }
    }
    document.addEventListener("mousedown", closeAccountMenu);
    return () => document.removeEventListener("mousedown", closeAccountMenu);
  }, []);

  function isActive(href: string) {
    return pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));
  }
  function closeMenus() {
    setMobileOpen(false);
    if (accountMenuRef.current) accountMenuRef.current.open = false;
  }
  async function handleLogout() {
    closeMenus();
    await signOut({ callbackUrl: "/" });
  }
  const desktopItem = "block rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-100";
  const mobileItem = "rounded-lg px-4 py-3 text-slate-700 hover:bg-slate-100";

  return (
    <header className="sticky top-0 z-50 bg-white shadow-sm">
      <div className="mx-auto max-w-7xl px-4">
        <div className="flex min-h-20 items-center justify-between gap-2 sm:gap-4">
          <Link href="/" onClick={closeMenus} className="flex shrink-0 items-center gap-2 sm:gap-3">
            <Image src="/logo-amac.png" alt="Logo AMAC" width={55} height={55} className="h-11 w-11 object-contain sm:h-[55px] sm:w-[55px]" />
            <span className="text-lg font-bold text-slate-800 sm:text-xl">AMAC</span>
          </Link>

          <nav aria-label="Navigation principale" className="hidden items-center gap-4 lg:flex">
            {menuItems.map((item) => (
              <Link key={item.href} href={item.href} aria-current={isActive(item.href) ? "page" : undefined}
                className={`text-sm font-medium transition-colors ${isActive(item.href) ? "text-blue-600" : "text-slate-700 hover:text-blue-600"}`}>
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="hidden items-center gap-3 lg:flex">
            {loading ? <span className="text-sm text-slate-500">Chargement...</span> : !connected ? (
              <>
                <Link href="/connexion" className="text-sm font-medium text-slate-700 hover:text-blue-600">Connexion</Link>
                <Link href="/inscription" className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700">Inscription</Link>
              </>
            ) : (
              <details ref={accountMenuRef} className="relative">
                <summary className="flex cursor-pointer list-none items-center gap-2 rounded-lg bg-slate-100 px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-200">
                  <span aria-hidden="true">👤</span><span className="max-w-40 truncate">{userName}</span><span aria-hidden="true">▾</span>
                </summary>
                <div className="absolute right-0 mt-2 w-64 rounded-xl border border-slate-200 bg-white p-2 shadow-xl">
                  <div className="mb-2 border-b border-slate-100 px-3 py-3">
                    <p className="truncate font-semibold text-slate-800">{session.user?.name}</p>
                    <p className="truncate text-xs text-slate-500">{session.user?.email}</p>
                    <p className="mt-1 text-xs text-blue-600">{isAdmin ? "Administrateur" : "Adhérent"}</p>
                  </div>
                  <p className="px-3 py-2 text-xs font-semibold uppercase text-slate-400">{isAdmin ? "Administration" : "Espace membre"}</p>
                  {accountItems.map((item) => (
                    <Link key={item.href} href={item.href} onClick={closeMenus} className={desktopItem}>{item.label}</Link>
                  ))}
                  <div className="my-2 border-t border-slate-100" />
                  <Link href="/changer-mot-de-passe" onClick={closeMenus} className={desktopItem}>🔐 Changer mon mot de passe</Link>
                  <div className="my-2 border-t border-slate-100" />
                  <button type="button" onClick={handleLogout} className="w-full rounded-lg px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50">🚪 Déconnexion</button>
                </div>
              </details>
            )}
          </div>

          {/* Visible even while the hamburger menu is closed. */}
          <div className="ml-auto flex min-w-0 flex-1 items-center justify-end gap-2 lg:hidden">
            {loading ? (
              <span className="text-xs text-slate-500">Chargement...</span>
            ) : connected ? (
              <div className="flex min-w-0 max-w-[190px] flex-col items-end gap-1 sm:max-w-[320px]">
                <p className="flex max-w-full items-center gap-1 text-xs font-semibold text-slate-800" title={userName}>
                  <span className="h-2 w-2 shrink-0 rounded-full bg-green-500" aria-hidden="true" />
                  <span className="min-w-0 truncate">Connecté : {userName}</span>
                </p>
                <Link href={accountHref} onClick={closeMenus} className="rounded-md bg-blue-600 px-2 py-1 text-xs font-semibold text-white hover:bg-blue-700">
                  {isAdmin ? "Administration" : "Mon espace"}
                </Link>
              </div>
            ) : null}
            <button type="button" onClick={() => setMobileOpen(!mobileOpen)} aria-label={mobileOpen ? "Fermer le menu" : "Ouvrir le menu"}
              aria-expanded={mobileOpen} aria-controls="mobile-navbar" className="shrink-0 rounded-lg p-2 text-slate-800 hover:bg-slate-100">
              <span className="text-2xl" aria-hidden="true">{mobileOpen ? "✕" : "☰"}</span>
            </button>
          </div>
        </div>

        {mobileOpen && (
          <nav id="mobile-navbar" aria-label="Navigation mobile" className="max-h-[calc(100dvh-5rem)] overflow-y-auto border-t border-slate-100 pb-5 lg:hidden">
            <div className="flex flex-col gap-1 pt-4">
              {menuItems.map((item) => (
                <Link key={item.href} href={item.href} onClick={closeMenus} aria-current={isActive(item.href) ? "page" : undefined}
                  className={`rounded-lg px-4 py-3 font-medium ${isActive(item.href) ? "bg-blue-50 text-blue-600" : "text-slate-700 hover:bg-slate-100"}`}>
                  {item.label}
                </Link>
              ))}
              <div className="my-3 border-t border-slate-200" />
              {loading ? <p className="px-4 py-3 text-slate-500">Chargement...</p> : !connected ? (
                <>
                  <Link href="/connexion" onClick={closeMenus} className={mobileItem}>Connexion</Link>
                  <Link href="/inscription" onClick={closeMenus} className="mt-2 rounded-lg bg-blue-600 px-4 py-3 text-center font-semibold text-white">Inscription</Link>
                </>
              ) : (
                <>
                  <div className="mb-2 rounded-lg bg-blue-50 px-4 py-3">
                    <p className="text-xs font-semibold text-green-700">● Connecté</p>
                    <p className="break-words font-semibold text-slate-800">{userName}</p>
                    <p className="break-all text-sm text-slate-500">{session.user?.email}</p>
                    <p className="mt-1 text-xs text-blue-600">{isAdmin ? "Administrateur" : "Adhérent"}</p>
                  </div>
                  <p className="px-4 pb-2 pt-4 text-xs font-semibold uppercase text-slate-400">{isAdmin ? "Administration" : "Espace membre"}</p>
                  {accountItems.map((item) => (
                    <Link key={item.href} href={item.href} onClick={closeMenus} className={mobileItem}>{item.label}</Link>
                  ))}
                  <Link href="/changer-mot-de-passe" onClick={closeMenus} className={mobileItem}>🔐 Changer mon mot de passe</Link>
                  <button type="button" onClick={handleLogout} className="rounded-lg px-4 py-3 text-left text-red-600 hover:bg-red-50">🚪 Déconnexion</button>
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
  return <SessionProvider><NavbarContent /></SessionProvider>;
}
